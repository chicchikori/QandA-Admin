<?php

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode(["is_success" => false, "error" => "POSTリクエスト不使用"]);
    exit;
}


$json = file_get_contents('php://input');
$data = json_decode($json, true);

if (!isset($data['reaction'])) {
    echo json_encode(['is_success' => false, 'error' => 'text is no exist']);
    exit;
}
$reaction = $data['reaction'];

if (!isset($data['question_uuid'])) {
    echo json_encode(['is_success' => false, 'error' => 'text is no exist']);
    exit;
}
$question_uuid = $data['question_uuid'];

if (!isset($data['device_hash'])) {
    echo json_encode(['is_success' => false, 'error' => 'device_hash is no exist']);
    exit;
}

$device_hash = $data['device_hash'];


require_once('../../../php/main/reaction/reaction.php');

addReaction($reaction, $question_uuid, $device_hash);





?>