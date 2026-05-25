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


if (!isset($data['content'])) {
    echo json_encode(['is_success' => false, 'error' => 'content is no exist']);
    exit;
}

$content = $data['content'];


if (!isset($data['question_uuid'])) {
    echo json_encode(['is_success' => false, 'error' => 'question_uuid is no exist']);
    exit;
}

$question_uuid = $data['question_uuid'];


require_once('../../../php/main/edit/edit.php');

header('Content-tyoe: application/json');
echo editQuestion($question_uuid, $content, $device_hash);
?>