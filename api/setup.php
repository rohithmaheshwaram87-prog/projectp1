<?php
require_once __DIR__ . '/config.php';

try {
    // 1. Connect to MySQL server without selecting DB to create database if missing
    $pdo_server = new PDO("mysql:host=$db_host;charset=utf8mb4", $db_user, $db_pass, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION
    ]);
    
    $pdo_server->exec("CREATE DATABASE IF NOT EXISTS `$db_name` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci");
    
    // 2. Connect to pixels_cms database
    $pdo = getDB();
    if (!$pdo) {
        throw new Exception("Could not connect to database $db_name");
    }

    // 3. Create Users Table
    $pdo->exec("CREATE TABLE IF NOT EXISTS `users` (
        `id` INT AUTO_INCREMENT PRIMARY KEY,
        `email` VARCHAR(191) NOT NULL UNIQUE,
        `password` VARCHAR(255) NOT NULL,
        `name` VARCHAR(100) NOT NULL,
        `role` ENUM('admin', 'editor') NOT NULL DEFAULT 'editor',
        `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;");

    // Create default master admin user if not exists
    $stmt = $pdo->prepare("SELECT COUNT(*) FROM `users` WHERE `email` = ?");
    $stmt->execute(['boss@pixelsandportfolios.com']);
    if ($stmt->fetchColumn() == 0) {
        $master_pass_hash = password_hash('boss2026', PASSWORD_BCRYPT);
        $insert_user = $pdo->prepare("INSERT INTO `users` (`email`, `password`, `name`, `role`) VALUES (?, ?, ?, ?)");
        $insert_user->execute(['boss@pixelsandportfolios.com', $master_pass_hash, 'Master Boss Admin', 'admin']);
    }

    // 4. Create Projects Table
    $pdo->exec("CREATE TABLE IF NOT EXISTS `projects` (
        `id` VARCHAR(100) PRIMARY KEY,
        `title` VARCHAR(255) NOT NULL,
        `category` VARCHAR(100) NOT NULL,
        `url` TEXT NOT NULL,
        `image` TEXT NOT NULL,
        `description` TEXT NOT NULL,
        `technologies` TEXT NOT NULL,
        `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;");

    // Insert default projects if table is empty
    $stmt_proj = $pdo->query("SELECT COUNT(*) FROM `projects`");
    if ($stmt_proj->fetchColumn() == 0) {
        $default_projects = [
            [
                'id' => 'cyber-portfolio',
                'title' => 'Cyber Portfolio',
                'category' => 'Developer Portfolio',
                'url' => 'https://cyber-port-seven.vercel.app/',
                'image' => '/cyber-port.png',
                'description' => 'A high-performance developer portfolio built with cyber-inspired terminal grids, real-time command line feeds, and interactive developer resume sections.',
                'technologies' => json_encode(['React 18', 'TypeScript', 'Tailwind CSS', 'Framer Motion', 'Vite'])
            ],
            [
                'id' => 'prisma-portfolio',
                'title' => 'Prisma Portfolio',
                'category' => 'Personal Branding Portfolio',
                'url' => 'https://prisma-portfolio-nine.vercel.app/',
                'image' => '/prisma-port.png',
                'description' => 'A minimal, modern personal branding platform for founders, freelancers, and designers with typographic clarity and client case studies.',
                'technologies' => json_encode(['Next.js', 'React', 'Vanilla CSS', 'Framer Motion'])
            ],
            [
                'id' => 'lithos',
                'title' => 'Lithos',
                'category' => 'Creative Brand Portfolio',
                'url' => 'https://lithos-port.vercel.app/',
                'image' => '/lithos-port.png',
                'description' => 'An artistic creative brand portfolio styled like an architectural publication with asymmetric editorial layouts.',
                'technologies' => json_encode(['React 18', 'Tailwind CSS', 'Framer Motion', 'Vite'])
            ],
            [
                'id' => 'marketing-portfolio',
                'title' => 'Marketing Portfolio',
                'category' => 'Marketing & Campaign Portfolio',
                'url' => 'https://marketingportfolio-nine.vercel.app/',
                'image' => '/marketing-port.png',
                'description' => 'A dedicated marketing portfolio designed to highlight campaigns, professional growth metrics, and high-conversion strategies.',
                'technologies' => json_encode(['React', 'Tailwind CSS', 'Framer Motion', 'Vite'])
            ]
        ];

        $ins_proj = $pdo->prepare("INSERT INTO `projects` (`id`, `title`, `category`, `url`, `image`, `description`, `technologies`) VALUES (?, ?, ?, ?, ?, ?, ?)");
        foreach ($default_projects as $p) {
            $ins_proj->execute([$p['id'], $p['title'], $p['category'], $p['url'], $p['image'], $p['description'], $p['technologies']]);
        }
    }

    // 5. Create Contact & Settings Table
    $pdo->exec("CREATE TABLE IF NOT EXISTS `site_settings` (
        `setting_key` VARCHAR(100) PRIMARY KEY,
        `setting_value` LONGTEXT NOT NULL,
        `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;");

    // Insert default contact info if empty
    $stmt_set = $pdo->query("SELECT COUNT(*) FROM `site_settings`");
    if ($stmt_set->fetchColumn() == 0) {
        $default_settings = [
            'contact_numbers' => json_encode(['8309337729', '9346915965', '9849894706']),
            'contact_email' => 'pixelsandportfolios@gmail.com',
            'whatsapp_number' => '918309337729',
            'whatsapp_message' => "Hello! I am interested in your design & website services.\nI would like to discuss a project with Pixel's & Portfolio's."
        ];

        $ins_set = $pdo->prepare("INSERT INTO `site_settings` (`setting_key`, `setting_value`) VALUES (?, ?)");
        foreach ($default_settings as $k => $v) {
            $ins_set->execute([$k, $v]);
        }
    }

    echo json_encode([
        "success" => true,
        "message" => "Database pixels_cms and all tables initialized successfully!",
        "master_email" => "boss@pixelsandportfolios.com"
    ]);

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        "success" => false,
        "error" => $e->getMessage()
    ]);
}
?>
