<?php

class DocumentTemplate
{
    private $table = 'document_templates';
    private $db;

    public function __construct()
    {
        $this->db = new Database;
    }

    public function getAllTemplates($search = '', $status = 'all')
    {
        $sql = "SELECT t.*, u.full_name AS creator_name FROM " . $this->table . " t LEFT JOIN users u ON u.id = t.created_by WHERE 1=1";

        $cleanSearch = trim((string) $search);

        if ($status === 'active') {
            $sql .= " AND t.is_active = TRUE";
        } elseif ($status === 'inactive') {
            $sql .= " AND t.is_active = FALSE";
        }

        if ($cleanSearch !== '') {
            $sql .= " AND (t.title ILIKE :search OR t.template_code ILIKE :search OR COALESCE(t.description, '') ILIKE :search)";
        }

        $sql .= " ORDER BY t.updated_at DESC";

        $this->db->query($sql);

        if ($cleanSearch !== '') {
            $this->db->bind('search', '%' . $cleanSearch . '%');
        }

        return $this->db->resultSet();
    }

    public function getActiveTemplates()
    {
        $sql = "SELECT t.*, u.full_name AS creator_name FROM " . $this->table . " t LEFT JOIN users u ON u.id = t.created_by WHERE t.is_active = TRUE ORDER BY t.title ASC";

        $this->db->query($sql);

        return $this->db->resultSet();
    }

    public function getTemplateById($id)
    {
        $template = false;

        if (isValidUuid($id)) {
            $sql = "SELECT t.*, u.full_name AS creator_name FROM " . $this->table . " t LEFT JOIN users u ON u.id = t.created_by WHERE t.id = :id LIMIT 1";

            $this->db->query($sql);
            $this->db->bind('id', $id);

            $template = $this->db->single();
        }

        return $template;
    }

    public function isCodeExists($code, $excludeId = null)
    {
        $exists = false;
        $cleanCode = strtoupper(trim((string) $code));

        if ($cleanCode !== '') {
            $sql = "SELECT id FROM " . $this->table . " WHERE UPPER(template_code) = :template_code";
            $hasExclude = !empty($excludeId) && isValidUuid($excludeId);

            if ($hasExclude) {
                $sql .= " AND id <> :exclude_id";
            }

            $sql .= " LIMIT 1";

            $this->db->query($sql);
            $this->db->bind('template_code', $cleanCode);

            if ($hasExclude) {
                $this->db->bind('exclude_id', $excludeId);
            }

            $row = $this->db->single();
            $exists = !empty($row);
        }

        return $exists;
    }

    public function createTemplate($data)
    {
        $createdId = false;
        $schemaJson = is_string($data['placeholders_schema'] ?? null)
            ? $data['placeholders_schema']
            : json_encode($data['placeholders_schema'] ?? [], JSON_UNESCAPED_UNICODE);

        $slotsJson = is_string($data['signature_slots'] ?? null)
            ? $data['signature_slots']
            : json_encode($data['signature_slots'] ?? [], JSON_UNESCAPED_UNICODE);

        $isActive = !empty($data['is_active']) ? 'true' : 'false';

        try {
            $sql = "INSERT INTO " . $this->table . " (created_by, template_code, title, description, html_content, placeholders_schema, signature_slots, is_active) VALUES (:created_by, :template_code, :title, :description, :html_content, CAST(:placeholders_schema AS JSONB), CAST(:signature_slots AS JSONB), :is_active) RETURNING id";

            $this->db->query($sql);
            $this->db->bind('created_by', $data['created_by']);
            $this->db->bind('template_code', strtoupper(trim($data['template_code'])));
            $this->db->bind('title', trim($data['title']));
            $this->db->bind('description', $data['description'] ?? '');
            $this->db->bind('html_content', $data['html_content']);
            $this->db->bind('placeholders_schema', $schemaJson);
            $this->db->bind('signature_slots', $slotsJson);
            $this->db->bind('is_active', $isActive);

            $row = $this->db->single();
            $createdId = !empty($row['id']) ? $row['id'] : false;
        } catch (Throwable $exception) {
            error_log('DocumentTemplate::createTemplate failed: ' . $exception->getMessage());

            $createdId = false;
        }

        return $createdId;
    }

    public function updateTemplate($id, $data)
    {
        $updated = false;

        if (isValidUuid($id)) {
            $schemaJson = is_string($data['placeholders_schema'] ?? null)
                ? $data['placeholders_schema']
                : json_encode($data['placeholders_schema'] ?? [], JSON_UNESCAPED_UNICODE);

            $slotsJson = is_string($data['signature_slots'] ?? null)
                ? $data['signature_slots']
                : json_encode($data['signature_slots'] ?? [], JSON_UNESCAPED_UNICODE);

            $isActive = !empty($data['is_active']) ? 'true' : 'false';

            try {
                $sql = "UPDATE " . $this->table . " SET template_code = :template_code, title = :title, description = :description, html_content = :html_content, placeholders_schema = CAST(:placeholders_schema AS JSONB), signature_slots = CAST(:signature_slots AS JSONB), is_active = :is_active, updated_at = CURRENT_TIMESTAMP WHERE id = :id";

                $this->db->query($sql);
                $this->db->bind('id', $id);
                $this->db->bind('template_code', strtoupper(trim($data['template_code'])));
                $this->db->bind('title', trim($data['title']));
                $this->db->bind('description', $data['description'] ?? '');
                $this->db->bind('html_content', $data['html_content']);
                $this->db->bind('placeholders_schema', $schemaJson);
                $this->db->bind('signature_slots', $slotsJson);
                $this->db->bind('is_active', $isActive);

                $executed = $this->db->execute();
                $updated = $executed && $this->db->rowCount() > 0;
            } catch (Throwable $exception) {
                error_log('DocumentTemplate::updateTemplate failed for ' . $id . ': ' . $exception->getMessage());

                $updated = false;
            }
        }

        return $updated;
    }

    public function toggleStatus($id)
    {
        $result = false;
        $template = $this->getTemplateById($id);

        if ($template) {
            $isCurrentlyActive = ($template['is_active'] === true || $template['is_active'] === 't' || $template['is_active'] === '1' || $template['is_active'] === 1);
            $newStatus = $isCurrentlyActive ? 'false' : 'true';

            try {
                $this->db->query("UPDATE " . $this->table . " SET is_active = :is_active, updated_at = CURRENT_TIMESTAMP WHERE id = :id");
                $this->db->bind('id', $id);
                $this->db->bind('is_active', $newStatus);

                $executed = $this->db->execute();
                $result = $executed && $this->db->rowCount() > 0;
            } catch (Throwable $exception) {
                error_log('DocumentTemplate::toggleStatus failed for ' . $id . ': ' . $exception->getMessage());

                $result = false;
            }
        }

        return $result;
    }

    public function deleteTemplate($id)
    {
        $deleted = false;

        if (isValidUuid($id)) {
            try {
                $this->db->query("DELETE FROM " . $this->table . " WHERE id = :id");
                $this->db->bind('id', $id);

                $executed = $this->db->execute();
                $deleted = $executed && $this->db->rowCount() > 0;
            } catch (Throwable $exception) {
                error_log('DocumentTemplate::deleteTemplate failed for ' . $id . ': ' . $exception->getMessage());

                $deleted = false;
            }
        }

        return $deleted;
    }

    public function getTemplateStatistics()
    {
        $sql = "SELECT COUNT(*) AS total_templates, COUNT(CASE WHEN is_active = TRUE THEN 1 END) AS active_count, COUNT(CASE WHEN is_active = FALSE THEN 1 END) AS inactive_count FROM " . $this->table;

        $this->db->query($sql);

        return $this->db->single();
    }

    public function attachSignatureSlotDetails(array $templates, $userModel)
    {
        $allFixedIds = [];

        foreach ($templates as $tpl) {
            $decoded = is_string($tpl['signature_slots'] ?? null)
                ? json_decode($tpl['signature_slots'], true)
                : ($tpl['signature_slots'] ?? []);

            if (is_array($decoded)) {
                foreach ($decoded as $slot) {
                    if (($slot['mode'] ?? '') === 'FIXED' && !empty($slot['signer_id']) && isValidUuid($slot['signer_id'])) {
                        $allFixedIds[] = $slot['signer_id'];
                    }
                }
            }
        }

        $profiles = !empty($allFixedIds) ? $userModel->getSignerProfilesByIds($allFixedIds) : [];
        $enrichedTemplates = [];

        foreach ($templates as $tpl) {
            $decoded = is_string($tpl['signature_slots'] ?? null)
                ? json_decode($tpl['signature_slots'], true)
                : ($tpl['signature_slots'] ?? []);

            $slots = is_array($decoded) ? $decoded : [];
            $enrichedSlots = [];
            $needsUpdate = count($slots) === 0;

            foreach ($slots as $index => $slot) {
                $slotNum = (int) ($slot['slot'] ?? ($index + 1));
                $mode = ($slot['mode'] ?? 'REQUESTER') === 'FIXED' ? 'FIXED' : 'REQUESTER';
                $signerId = ($mode === 'FIXED' && !empty($slot['signer_id'])) ? (string) $slot['signer_id'] : null;
                $signerData = null;

                if ($mode === 'FIXED') {
                    if ($signerId !== null && isset($profiles[$signerId])) {
                        $profile = $profiles[$signerId];
                        $isAssignable = !empty($profile['is_assignable']);

                        if (!$isAssignable) {
                            $needsUpdate = true;
                        }

                        $signerData = [
                            'id' => $profile['id'],
                            'full_name' => $profile['full_name'],
                            'identity_number' => $profile['identity_number'],
                            'email' => $profile['email'],
                            'position' => $profile['position'] ?? '',
                            'study_program' => $profile['study_program'] ?? '',
                            'role_display_name' => $profile['role_display_name'] ?? '',
                            'is_assignable' => $isAssignable,
                        ];
                    } else {
                        $needsUpdate = true;
                    }
                }

                $hasPosition = isset($slot['x'], $slot['y_offset'])
                    && is_numeric($slot['x'])
                    && is_numeric($slot['y_offset']);
                $slotX = $hasPosition ? round((float) $slot['x'], 6) : null;
                $slotYOffset = $hasPosition ? round((float) $slot['y_offset'], 2) : null;

                $enrichedSlots[] = [
                    'slot' => $slotNum,
                    'label' => trim((string) ($slot['label'] ?? '')),
                    'mode' => $mode,
                    'signer_id' => $signerId,
                    'allow_self' => $mode === 'REQUESTER' && (($slot['allow_self'] ?? false) === true),
                    'x' => $slotX,
                    'y_offset' => $slotYOffset,
                    'signer' => $signerData,
                ];
            }

            $tpl['signature_slots_enriched'] = $enrichedSlots;
            $tpl['needs_update'] = $needsUpdate;
            $enrichedTemplates[] = $tpl;
        }

        return $enrichedTemplates;
    }
}
