<?php

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode(["is_success" => false, "error" => "POSTリクエスト不使用"]);
    exit;
}
$json = file_get_contents('php://input');
$data = json_decode($json, true);
if (!isset($data['device_hash'])) {
    echo json_encode(['is_success' => false, 'error' => 'device_hash is no exist']);
    exit;
}

$device_hash = $data['device_hash'];
require_once('../../../php/main/questions/questions.php');

header('Content-tyoe: application/json');
echo getQuestions($device_hash);
?>