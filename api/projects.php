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
        $stmt = $pdo->query("SELECT * FROM `projects` ORDER BY `updated_at` DESC");
        $rows = $stmt->fetchAll();
        foreach ($rows as &$row) {
            $row['technologies'] = json_decode($row['technologies'], true) ?: [];
        }
        echo json_encode($rows);
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(["error" => $e->getMessage()]);
    }
    exit();
}

if ($method === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);
    $id = trim($input['id'] ?? '');
    $title = trim($input['title'] ?? '');
    $category = trim($input['category'] ?? '');
    $url = trim($input['url'] ?? '');
    $image = trim($input['image'] ?? '');
    $description = trim($input['description'] ?? '');
    $technologies = json_encode($input['technologies'] ?? []);

    if (empty($id) || empty($title)) {
        http_response_code(400);
        echo json_encode(["success" => false, "error" => "ID and title are required"]);
        exit();
    }

    if (!$pdo) {
        http_response_code(500);
        echo json_encode(["success" => false, "error" => "Database connection failed"]);
        exit();
    }

    try {
        $stmt = $pdo->prepare("REPLACE INTO `projects` (`id`, `title`, `category`, `url`, `image`, `description`, `technologies`) VALUES (?, ?, ?, ?, ?, ?, ?)");
        $stmt->execute([$id, $title, $category, $url, $image, $description, $technologies]);
        echo json_encode(["success" => true, "message" => "Project saved successfully"]);
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(["success" => false, "error" => $e->getMessage()]);
    }
    exit();
}

if ($method === 'DELETE') {
    $id = $_GET['id'] ?? '';
    if (empty($id)) {
        http_response_code(400);
        echo json_encode(["success" => false, "error" => "Project ID required"]);
        exit();
    }

    if (!$pdo) {
        http_response_code(500);
        echo json_encode(["success" => false, "error" => "Database connection failed"]);
        exit();
    }

    try {
        $stmt = $pdo->prepare("DELETE FROM `projects` WHERE `id` = ?");
        $stmt->execute([$id]);
        echo json_encode(["success" => true, "message" => "Project deleted successfully"]);
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(["success" => false, "error" => $e->getMessage()]);
    }
    exit();
}
?>
