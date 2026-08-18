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
    echo json_encode(["error" => "Method Not Allowed. Use POST."]);
    exit();
}

$key_secret = "MX08thHihchHjJ3pMfolSWII";

// Parse raw JSON payload
$raw_input = file_get_contents("php://input");
$data = json_decode($raw_input, true);

$order_id = isset($data['razorpay_order_id']) ? trim($data['razorpay_order_id']) : '';
$payment_id = isset($data['razorpay_payment_id']) ? trim($data['razorpay_payment_id']) : '';
$signature = isset($data['razorpay_signature']) ? trim($data['razorpay_signature']) : '';

if (empty($order_id) || empty($payment_id) || empty($signature)) {
    http_response_code(400);
    echo json_encode([
        "success" => false,
        "message" => "Missing required payment verification fields."
    ]);
    exit();
}

// Calculate expected signature using Razorpay Secret Key
$generated_signature = hash_hmac('sha256', $order_id . '|' . $payment_id, $key_secret);

if (hash_equals($generated_signature, $signature)) {
    echo json_encode([
        "success" => true,
        "message" => "Payment verified successfully.",
        "order_id" => $order_id,
        "payment_id" => $payment_id
    ]);
} else {
    http_response_code(400);
    echo json_encode([
        "success" => false,
        "message" => "Signature verification failed. Invalid payment payload."
    ]);
}
?>
