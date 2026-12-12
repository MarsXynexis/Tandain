<?php

class Database
{
    private static $sharedDbh = null;
    private $host;
    private $port;
    private $user;
    private $pass;
    private $db_name;
    private $dbh;
    private $stmt;

    public function __construct()
    {
        if (self::$sharedDbh !== null) {
            $this->dbh = self::$sharedDbh;
        } else {
            $env = parse_ini_file('.env');
            $this->host = $env['DB_HOST'] ?? 'localhost';
            $this->port = $env['DB_PORT'] ?? '5432';
            $this->user = $env['DB_USER'] ?? 'postgres';
            $this->pass = $env['DB_PASS'] ?? '';
            $this->db_name = $env['DB_NAME'] ?? 'tandain';
            $sslMode = trim($env['DB_SSLMODE'] ?? '');
            $endpointId = trim($env['DB_ENDPOINT_ID'] ?? '');
            $isNeonHost = str_ends_with(strtolower($this->host), '.neon.tech');

            if ($isNeonHost) {
                if ($sslMode === '') {
                    $sslMode = 'require';
                }

                if ($endpointId === '') {
                    $hostParts = explode('.', $this->host);
                    $endpointId = preg_replace('/-pooler$/', '', $hostParts[0] ?? '');
                }
            }

            $dsn = "pgsql:host=" . $this->host . ";port=" . $this->port . ";dbname=" . $this->db_name;

            if ($sslMode !== '') {
                $dsn .= ";sslmode=" . $sslMode;
            }

            if ($endpointId !== '') {
                $dsn .= ";options='endpoint=" . $endpointId . "'";
            }

            try {
                self::$sharedDbh = new PDO($dsn, $this->user, $this->pass);
                self::$sharedDbh->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
                $this->dbh = self::$sharedDbh;
            } catch (PDOException $e) {
                die($e->getMessage());
            }
        }
    }

    public function query($query)
    {
        $this->stmt = $this->dbh->prepare($query);
    }

    public function bind($param, $value)
    {
        $this->stmt->bindValue($param, $value);
    }

    public function execute()
    {
        return $this->stmt->execute();
    }

    public function resultSet()
    {
        $this->execute();

        return $this->stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    public function single()
    {
        $this->execute();

        return $this->stmt->fetch(PDO::FETCH_ASSOC);
    }

    public function rowCount()
    {
        return $this->stmt->rowCount();
    }

    public function getConnection(): PDO
    {
        return $this->dbh;
    }

    public function beginTransaction()
    {
        return $this->dbh->beginTransaction();
    }

    public function commit()
    {
        return $this->dbh->commit();
    }

    public function rollBack()
    {
        return $this->dbh->rollBack();
    }
}
