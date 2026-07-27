<?php
require_once __DIR__ . '/config.php';

$pdo = getDB();
$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    if (!$pdo) {
        echo json_encode(new stdClass());
        exit();
    }
    try {
        $stmt = $pdo->query("SELECT * FROM `site_settings`");
        $rows = $stmt->fetchAll();
        $settings = [];
        foreach ($rows as $row) {
            $val = json_decode($row['setting_value'], true);
            $settings[$row['setting_key']] = ($val !== null) ? $val : $row['setting_value'];
        }
        echo json_encode($settings);
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(["error" => $e->getMessage()]);
    }
    exit();
}

if ($method === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);
    if (!is_array($input)) {
        http_response_code(400);
        echo json_encode(["success" => false, "error" => "Invalid payload"]);
        exit();
    }

    if (!$pdo) {
        http_response_code(500);
        echo json_encode(["success" => false, "error" => "Database connection failed"]);
        exit();
    }

    try {
        $stmt = $pdo->prepare("REPLACE INTO `site_settings` (`setting_key`, `setting_value`) VALUES (?, ?)");
        foreach ($input as $key => $val) {
            $str_val = is_array($val) ? json_encode($val) : strval($val);
            $stmt->execute([$key, $str_val]);
        }
        echo json_encode(["success" => true, "message" => "Site content updated successfully"]);
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(["success" => false, "error" => $e->getMessage()]);
    }
    exit();
}
?>
