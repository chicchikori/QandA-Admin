<?php

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode(["is_success" => false, "error" => "POSTリクエスト不使用"]);
    exit;
}


$json = file_get_contents('php://input');
$data = json_decode($json, true);

if (!isset($data['text'])) {
    echo json_encode(['is_success' => false, 'error' => 'text is no exist']);
    exit;
}
$text = $data['text'];

if (!isset($data['device_hash'])) {
    echo json_encode(['is_success' => false, 'error' => 'device_hash is no exist']);
    exit;
}

$device_hash = $data['device_hash'];


require_once('../../../php/main/submit/submit.php');

echo addQuestion($text, $device_hash);





?>