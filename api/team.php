<?php
require_once __DIR__ . '/config.php';

$pdo = getDB();
$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    if (!$pdo) {
        echo json_encode([]);
        exit();
    }
    try {
        $stmt = $pdo->query("SELECT `id`, `email`, `name`, `role`, `created_at` FROM `users` ORDER BY `created_at` DESC");
        echo json_encode($stmt->fetchAll());
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(["error" => $e->getMessage()]);
    }
    exit();
}

if ($method === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);
    $email = trim($input['email'] ?? '');
    $password = trim($input['password'] ?? '');
    $name = trim($input['name'] ?? '');
    $role = trim($input['role'] ?? 'editor');

    if (empty($email) || empty($password) || empty($name)) {
        http_response_code(400);
        echo json_encode(["success" => false, "error" => "Name, email, and password required"]);
        exit();
    }

    if (!$pdo) {
        http_response_code(500);
        echo json_encode(["success" => false, "error" => "Database connection failed"]);
        exit();
    }

    try {
        $hash = password_hash($password, PASSWORD_BCRYPT);
        $stmt = $pdo->prepare("INSERT INTO `users` (`email`, `password`, `name`, `role`) VALUES (?, ?, ?, ?) ON DUPLICATE KEY UPDATE `password` = VALUES(`password`), `name` = VALUES(`name`), `role` = VALUES(`role`)");
        $stmt->execute([$email, $hash, $name, $role]);
        echo json_encode(["success" => true, "message" => "Team member saved successfully"]);
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(["success" => false, "error" => $e->getMessage()]);
    }
    exit();
}

if ($method === 'DELETE') {
    $id = intval($_GET['id'] ?? 0);
    if ($id <= 0) {
        http_response_code(400);
        echo json_encode(["success" => false, "error" => "Invalid User ID"]);
        exit();
    }

    if (!$pdo) {
        http_response_code(500);
        echo json_encode(["success" => false, "error" => "Database connection failed"]);
        exit();
    }

    try {
        $stmt = $pdo->prepare("DELETE FROM `users` WHERE `id` = ? AND `role` != 'admin'");
        $stmt->execute([$id]);
        echo json_encode(["success" => true, "message" => "Team member removed"]);
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(["success" => false, "error" => $e->getMessage()]);
    }
    exit();
}
?>
