<?php
// Set CORS and Response Headers
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Content-Type: application/json; charset=UTF-8");

// Handle preflight OPTIONS request
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(["success" => false, "error" => "Method Not Allowed. Use POST."]);
    exit();
}

if (!isset($_FILES['file']) || $_FILES['file']['error'] !== UPLOAD_ERR_OK) {
    $errorCode = isset($_FILES['file']['error']) ? $_FILES['file']['error'] : 'No file uploaded';
    http_response_code(400);
    echo json_encode(["success" => false, "error" => "File upload failed with error code: " . $errorCode]);
    exit();
}

$file = $_FILES['file'];
$originalName = basename($file['name']);
$extension = strtolower(pathinfo($originalName, PATHINFO_EXTENSION));

// Allowed image types
$allowedExtensions = ['png', 'jpg', 'jpeg', 'webp', 'svg', 'gif'];
if (!in_array($extension, $allowedExtensions)) {
    http_response_code(400);
    echo json_encode(["success" => false, "error" => "Invalid file format. Allowed: " . implode(', ', $allowedExtensions)]);
    exit();
}

// Subfolder type (e.g. 'showcase', 'tryon', 'products')
$type = isset($_POST['type']) ? preg_replace('/[^a-zA-Z0-9_-]/', '', $_POST['type']) : 'products';
if (empty($type)) $type = 'products';

// Persistent storage path outside public_html (Never deleted during website redeployments)
$storageRoot = '/home/u443711640/media_storage';
if (!is_dir($storageRoot)) {
    @mkdir($storageRoot, 0755, true);
}

$targetDir = $storageRoot . '/' . $type;
if (!is_dir($targetDir)) {
    @mkdir($targetDir, 0755, true);
}

// Auto-repair symlink in public_html if missing after a build deployment
$symlinkPath = '/home/u443711640/domains/shreesj.com/public_html/media';
if (!file_exists($symlinkPath) && !is_link($symlinkPath)) {
    @symlink($storageRoot, $symlinkPath);
}

// Generate a clean safe filename
$cleanName = preg_replace('/[^a-zA-Z0-9_-]/', '_', pathinfo($originalName, PATHINFO_FILENAME));
$uniqueFilename = $cleanName . '_' . time() . '_' . substr(md5(uniqid(rand(), true)), 0, 6) . '.' . $extension;
$destination = $targetDir . '/' . $uniqueFilename;

if (!move_uploaded_file($file['tmp_name'], $destination)) {
    http_response_code(500);
    echo json_encode(["success" => false, "error" => "Failed to save uploaded file to persistent storage."]);
    exit();
}

@chmod($destination, 0644);

// Return public media URL
$publicUrl = "https://shreesj.com/media/" . $type . "/" . $uniqueFilename;

http_response_code(200);
echo json_encode([
    "success" => true,
    "url" => $publicUrl,
    "filename" => $uniqueFilename,
    "type" => $type,
    "size" => filesize($destination)
]);
?>
