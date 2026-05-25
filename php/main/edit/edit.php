<?php
require_once(__DIR__ . '/../sql/db_connect.php');
function editQuestion($uuid, $content, $device_hash)
{
    $dbh = db_connect();
    $sql = "UPDATE questions SET text=:content WHERE uuid=:uuid AND user_hash=:device_hash AND status<>'approved'";
    $sth = $dbh->prepare($sql);

    $sth->execute([':uuid' => $uuid, ':content' => $content, ':device_hash' => $device_hash]);

    $sql = 'SELECT id FROM questions WHERE uuid=:question_uuid';
    $sth = $dbh->prepare($sql);
    $sth->execute([':question_uuid' => $uuid]);
    $res = $sth->fetch(PDO::FETCH_ASSOC);

    if (isset($res['id'])) {

        $id = $res['id'];
    } else {
        echo 'no question';
        exit;
    }

    $editSQL = "INSERT INTO edits (question_id, user_hash, text) VALUES(:question_id, :device_hash, :content)";
    $sth = $dbh->prepare($editSQL);
    $sth->execute([":device_hash" => $device_hash, ":content" => $content, ":question_id" => $id]);
}