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

// Razorpay Credentials
$key_id = "rzp_test_TM2Qw3h2YFQA2K";
$key_secret = "MX08thHihchHjJ3pMfolSWII";

// Parse raw JSON payload
$raw_input = file_get_contents("php://input");
$data = json_decode($raw_input, true);

if (!isset($data['amount']) || !is_numeric($data['amount']) || $data['amount'] <= 0) {
    http_response_code(400);
    echo json_encode(["error" => "Invalid or missing amount."]);
    exit();
}

$amount_in_paise = round($data['amount'] * 100);

$orderData = [
    'receipt'         => 'rcpt_' . time() . '_' . rand(1000, 9999),
    'amount'          => $amount_in_paise,
    'currency'        => 'INR',
    'payment_capture' => 1
];

$ch = curl_init('https://api.razorpay.com/v1/orders');
curl_setopt($ch, CURLOPT_USERPWD, $key_id . ":" . $key_secret);
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch, CURLOPT_POST, true);
curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($orderData));
curl_setopt($ch, CURLOPT_HTTPHEADER, ['Content-Type: application/json']);
curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, true);

$response = curl_exec($ch);
$http_code = curl_getinfo($ch, CURLINFO_HTTP_CODE);

if (curl_errno($ch)) {
    $curl_error = curl_error($ch);
    curl_close($ch);
    http_response_code(500);
    echo json_encode(["error" => "cURL Error: " . $curl_error]);
    exit();
}

curl_close($ch);

http_response_code($http_code);
echo $response;
?>
