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
}
