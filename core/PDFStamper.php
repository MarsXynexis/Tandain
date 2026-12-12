<?php

use setasign\Fpdi\FpdiException;
use setasign\Fpdi\PdfParser\CrossReference\CrossReferenceException;
use setasign\Fpdi\Tcpdf\Fpdi;

class PDFStamper
{
    // Seluruh dimensi stempel menggunakan satuan milimeter (mm) agar sinkron dengan FPDI/TCPDF.
    // Slot referensi SLOT_WIDTH_MM x SLOT_HEIGHT_MM (58x18 mm) juga dipakai oleh frontend positioner.
    private const SLOT_WIDTH_MM = 58.0;
    private const SLOT_HEIGHT_MM = 18.0;
    private const QR_ONLY_SIZE_MM = 18.0;
    private const DUAL_QR_SIZE_MM = 16.0;
    private const CAPTION_FONT_PT = 5.2;
    private const CAPTION_LINE_HEIGHT_MM = 2.3;

    public static function describePdfException(Throwable $exception): string
    {
        $message = 'Berkas PDF rusak atau tidak dapat diproses oleh mesin stempel.';

        // Parser FPDI versi gratis tidak mendukung compressed cross-reference stream (PDF 1.5+).
        if ($exception instanceof CrossReferenceException) {
            if ($exception->getCode() === CrossReferenceException::COMPRESSED_XREF) {
                $message = 'Format PDF ini menggunakan kompresi modern (PDF 1.5+) yang belum didukung mesin stempel. Simpan ulang PDF melalui Print to PDF atau gunakan Template Surat.';
            } elseif ($exception->getCode() === CrossReferenceException::ENCRYPTED) {
                $message = 'Berkas PDF terproteksi kata sandi atau terenkripsi tidak dapat diproses.';
            } else {
                $message = 'Struktur berkas PDF tidak didukung oleh mesin stempel.';
            }
        }

        return $message;
    }

    public static function validateSourcePdf(string $sourcePdfPath): string
    {
        $errorMessage = '';

        if (!is_file($sourcePdfPath) || !is_readable($sourcePdfPath)) {
            $errorMessage = 'Berkas PDF tidak dapat dibaca.';
        } else {
            try {
                $pdf = new Fpdi();
                $pageCount = $pdf->setSourceFile($sourcePdfPath);

                if ($pageCount < 1) {
                    $errorMessage = 'Berkas PDF tidak memiliki halaman yang valid.';
                }
            } catch (Throwable $exception) {
                $errorMessage = self::describePdfException($exception);
            }
        }

        return $errorMessage;
    }

    public static function getReferenceSlotDimensionsMm(): array
    {
        return [
            'width' => self::SLOT_WIDTH_MM,
            'height' => self::SLOT_HEIGHT_MM,
        ];
    }

    public static function getPageSizes(string $sourcePdfPath): array
    {
        $pageSizes = [];

        if (is_file($sourcePdfPath) && is_readable($sourcePdfPath)) {
            try {
                $pdf = new Fpdi();
                $pageCount = (int) $pdf->setSourceFile($sourcePdfPath);

                for ($page = 1; $page <= $pageCount; $page++) {
                    $templateId = $pdf->importPage($page);
                    $size = $pdf->getTemplateSize($templateId);

                    if (is_array($size) && !empty($size['width']) && !empty($size['height'])) {
                        $pageSizes[$page] = [
                            'width' => (float) $size['width'],
                            'height' => (float) $size['height'],
                        ];
                    }
                }
            } catch (Throwable $exception) {
                $pageSizes = [];
            }
        }

        return $pageSizes;
    }

    public static function stamp(
        string $sourcePdfPath,
        string $signatureAbsolutePath,
        string $documentId,
        int $signingOrder,
        string $stampType,
        int $pageNumber,
        float $coordX,
        float $coordY,
        ?string $signedAt = null
    ): string {
        if (!is_file($sourcePdfPath) || !is_readable($sourcePdfPath)) {
            throw new RuntimeException('Berkas PDF sumber tidak tersedia atau tidak dapat dibaca.');
        }

        if (!in_array($stampType, ['DUAL_DISPLAY', 'QR_ONLY', 'SIGNATURE_ONLY'], true)) {
            throw new InvalidArgumentException('Jenis stempel tidak valid.');
        }

        if ($stampType !== 'QR_ONLY') {
            if ($signatureAbsolutePath === '' || !is_file($signatureAbsolutePath) || !is_readable($signatureAbsolutePath)) {
                throw new RuntimeException('Berkas gambar tanda tangan tidak tersedia atau tidak dapat dibaca.');
            }

            $signatureInfo = @getimagesize($signatureAbsolutePath);

            if (!$signatureInfo || $signatureInfo[2] !== IMAGETYPE_PNG) {
                throw new RuntimeException('Berkas tanda tangan harus berupa gambar PNG yang valid.');
            }
        }

        if (
            $pageNumber < 1
            || $signingOrder < 1
            || !isValidUuid($documentId)
            || !is_finite($coordX)
            || !is_finite($coordY)
        ) {
            throw new InvalidArgumentException('Identitas penandatanganan, halaman, atau koordinat stempel tidak valid.');
        }

        $outputDirectory = 'uploads/signed';

        if (!is_dir($outputDirectory) && !mkdir($outputDirectory, 0775, true) && !is_dir($outputDirectory)) {
            throw new RuntimeException('Folder penyimpanan PDF bertanda tangan tidak dapat dibuat.');
        }

        $fileName = sprintf(
            '%s_%d_%s_%s.pdf',
            $documentId,
            $signingOrder,
            date('YmdHis'),
            bin2hex(random_bytes(4))
        );
        $outputPath = $outputDirectory . '/' . $fileName;
        $formattedTime = formatTanggalIndo($signedAt !== null && trim($signedAt) !== '' ? $signedAt : date('c'), 'datetime');

        $pdf = new Fpdi();
        $pdf->setPrintHeader(false);
        $pdf->setPrintFooter(false);
        $pdf->SetMargins(0, 0, 0);
        $pdf->SetAutoPageBreak(false, 0);
        $pdf->SetCellPadding(0);

        try {
            $pageCount = $pdf->setSourceFile($sourcePdfPath);

            if ($pageNumber > $pageCount) {
                throw new InvalidArgumentException('Halaman penempatan stempel tidak tersedia pada PDF.');
            }

            // Impor ulang seluruh halaman sebagai template FPDI karena FPDI tidak memodifikasi PDF in-place.
            for ($page = 1; $page <= $pageCount; $page++) {
                $templateId = $pdf->importPage($page);
                $pageSize = $pdf->getTemplateSize($templateId);

                $pdf->AddPage($pageSize['orientation'], [$pageSize['width'], $pageSize['height']]);
                $pdf->useTemplate($templateId);

                if ($page === $pageNumber) {
                    self::drawStamp(
                        $pdf,
                        $signatureAbsolutePath,
                        self::verificationUrl($documentId),
                        $stampType,
                        $coordX,
                        $coordY,
                        (float) $pageSize['width'],
                        (float) $pageSize['height'],
                        $formattedTime
                    );
                }
            }

            $pdf->Output(realpath($outputDirectory) . DIRECTORY_SEPARATOR . $fileName, 'F');

            if (!is_file($outputPath) || filesize($outputPath) === 0) {
                throw new RuntimeException('PDF hasil stempel gagal disimpan.');
            }
        } catch (Throwable $exception) {
            // Hapus file output parsial jika proses rendering/penulisan gagal di tengah jalan.
            if (is_file($outputPath)) {
                @unlink($outputPath);
            }

            throw $exception;
        }

        return $outputPath;
    }

    private static function drawStamp(
        Fpdi $pdf,
        string $signaturePath,
        string $verificationUrl,
        string $stampType,
        float $coordX,
        float $coordY,
        float $pageWidth,
        float $pageHeight,
        string $formattedTime
    ): void {
        if (self::SLOT_WIDTH_MM > $pageWidth || self::SLOT_HEIGHT_MM > $pageHeight) {
            throw new RuntimeException('Halaman PDF terlalu kecil untuk memuat stempel.');
        }

        // Koordinat DB mengacu pada pojok kiri-atas slot referensi 58x18 mm lalu di-clamp agar tidak keluar halaman.
        $x = max(0.0, min(self::coordinateToMillimeters($coordX, $pageWidth), $pageWidth - self::SLOT_WIDTH_MM));
        $y = max(0.0, min(self::coordinateToMillimeters($coordY, $pageHeight), $pageHeight - self::SLOT_HEIGHT_MM));

        self::drawSignatureBlock(
            $pdf,
            $stampType,
            $signaturePath,
            $verificationUrl,
            $formattedTime,
            $x,
            $y
        );
    }

    private static function drawSignatureBlock(
        Fpdi $pdf,
        string $stampType,
        string $signaturePath,
        string $verificationUrl,
        string $formattedTime,
        float $x,
        float $y
    ): void {
        $standardLines = [
            'Ditandatangani secara elektronik',
            'Tandain PNJ · ' . $formattedTime,
        ];

        if ($stampType === 'QR_ONLY') {
            self::drawQrCode($pdf, $verificationUrl, $x, $y, self::QR_ONLY_SIZE_MM);

            $pdf->SetDrawColor(0, 75, 135);
            $pdf->SetLineWidth(0.6);
            $pdf->Line($x + 20.0, $y + 1.0, $x + 20.0, $y + 17.0);

            self::drawCaptionLines(
                $pdf,
                $x + 22.0,
                $y + 5.5,
                36.0,
                [
                    'Ditandatangani secara elektronik',
                    'Tandain PNJ · ' . $formattedTime,
                    'Pindai QR untuk verifikasi',
                ],
                'L'
            );
        } elseif ($stampType === 'SIGNATURE_ONLY') {
            self::drawSignatureImage($pdf, $signaturePath, $x + 6.0, $y, 46.0, 12.5);
            self::drawCaptionLines($pdf, $x + 6.0, $y + 13.0, 46.0, $standardLines, 'C');
        } else {
            self::drawQrCode($pdf, $verificationUrl, $x, $y + 1.0, self::DUAL_QR_SIZE_MM);

            $pdf->SetDrawColor(0, 75, 135);
            $pdf->SetLineWidth(0.6);
            $pdf->Line($x + 18.0, $y + 1.0, $x + 18.0, $y + 17.0);

            self::drawSignatureImage($pdf, $signaturePath, $x + 20.0, $y, 38.0, 12.0);
            self::drawCaptionLines($pdf, $x + 20.0, $y + 12.6, 38.0, $standardLines, 'L');
        }
    }

    private static function drawCaptionLines(
        Fpdi $pdf,
        float $x,
        float $y,
        float $width,
        array $lines,
        string $align
    ): void {
        $pdf->SetFont('helvetica', '', self::CAPTION_FONT_PT);
        $pdf->SetTextColor(71, 85, 105);

        foreach ($lines as $index => $line) {
            $pdf->SetXY($x, $y + ($index * self::CAPTION_LINE_HEIGHT_MM));
            $pdf->Cell($width, self::CAPTION_LINE_HEIGHT_MM, $line, 0, 0, $align);
        }

        $pdf->SetTextColor(0, 0, 0);
    }

    private static function drawQrCode(Fpdi $pdf, string $url, float $x, float $y, float $size): void
    {
        $style = [
            'border' => false,
            'padding' => 0,
            'fgcolor' => [0, 0, 0],
            'bgcolor' => false,
        ];

        $pdf->write2DBarcode($url, 'QRCODE,M', $x, $y, $size, $size, $style, 'N');
    }

    private static function drawSignatureImage(
        Fpdi $pdf,
        string $signaturePath,
        float $x,
        float $y,
        float $maxWidth,
        float $maxHeight
    ): void {
        $imageInfo = getimagesize($signaturePath);

        if (!$imageInfo || $imageInfo[0] < 1 || $imageInfo[1] < 1) {
            throw new RuntimeException('Berkas gambar tanda tangan tidak valid.');
        }

        $imageRatio = $imageInfo[0] / $imageInfo[1];
        $width = min($maxWidth, $maxHeight * $imageRatio);
        $height = $width / $imageRatio;
        $imageX = $x + ($maxWidth - $width) / 2.0;
        $imageY = $y + ($maxHeight - $height) / 2.0;

        $pdf->Image($signaturePath, $imageX, $imageY, $width, $height, 'PNG');
    }

    private static function coordinateToMillimeters(float $coordinate, float $pageDimension): float
    {
        return $coordinate * $pageDimension;
    }

    private static function verificationUrl(string $documentId): string
    {
        $environmentPath = '.env';
        $environment = is_file($environmentPath) ? parse_ini_file($environmentPath) : [];

        if ($environment === false) {
            throw new RuntimeException('Konfigurasi aplikasi tidak dapat dibaca.');
        }

        $appUrl = trim((string) ($environment['APP_URL'] ?? ''));

        if ($appUrl === '') {
            $scheme = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') ? 'https' : 'http';
            $host = $_SERVER['HTTP_HOST'] ?? 'localhost';
            $appUrl = $scheme . '://' . $host . '/Tandain';
        }

        return rtrim($appUrl, '/') . '/verify/' . rawurlencode($documentId);
    }
}
