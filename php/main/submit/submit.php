<?php

require_once(__DIR__ . '/../sql/db_connect.php');
require_once(__DIR__ . '/../questions/questions.php');
function addQuestion($text, $device_hash)
{
    $dbh = db_connect();

    $dbh->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);

    $uuid = bin2hex(random_bytes(16));
    $sql = 'INSERT INTO questions (uuid,user_hash,text) VALUES(:uuid,:device_hash,:text)';
    $stmt = $dbh->prepare($sql);
    $stmt->execute([':uuid' => $uuid, ':device_hash' => $device_hash, ':text' => $text]);
    $lastId = $dbh->lastInsertId();
    // echo $stmt->fetch();


    $sql = 'SELECT questions.status, questions.id as qid, questions.uuid as quuid, questions.text as qtext, questions.created_at as qcreated_at, questions.updated_at as qupdated_at,  questions.user_hash, answer.id as aid, answer.uuid as auuid, answer.text as atext, answer.created_at as acreated_at, answer.updated_at as aupdated_at FROM questions LEFT OUTER JOIN answer on answer.question_id=questions.id WHERE questions.id=:id;';
    $sth = $dbh->prepare($sql);
    $sth->execute([':id' => $lastId]);
    $row = $sth->fetch(PDO::FETCH_ASSOC);

    return json_encode(converter($row, $device_hash, $dbh));
}

?>