<?php

require_once(__DIR__ . '/../sql/db_connect.php');
function addReaction($reaction, $question_uuid, $device_hash)
{
    $dbh = db_connect();

    $dbh->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);

    $sql = 'SELECT id FROM questions WHERE uuid=:question_uuid';
    $sth = $dbh->prepare($sql);
    $sth->execute([':question_uuid' => $question_uuid]);
    $res = $sth->fetch(PDO::FETCH_ASSOC);

    if (isset($res['id'])) {

        $id = $res['id'];
    } else {
        echo 'no question';
        exit;
    }
    $ch = checkexist($device_hash, $id);
    if ($ch === 0) {
        $sql = 'INSERT INTO reactions (user_hash,question_id,reaction) VALUES(:device_hash,:quesion_id,:reaction)';
        $sth = $dbh->prepare($sql);
        $sth->execute([':device_hash' => $device_hash, ':reaction' => $reaction, ':quesion_id' => $id]);
        return 'add';
    }

    if ($ch === $reaction) {
        $updatesql = 'DELETE FROM reactions WHERE reactions.user_hash=:device_hash AND reactions.question_id=:id';
        $updatesth = $dbh->prepare($updatesql);
        $updatesth->execute([':id' => $id, ':device_hash' => $device_hash]);
        return 'delete';
    }

    $updatesql = 'UPDATE reactions SET reaction=:reaction WHERE reactions.user_hash=:device_hash AND reactions.question_id=:id';
    $updatesth = $dbh->prepare($updatesql);
    $updatesth->execute([':id' => $id, ':device_hash' => $device_hash, ':reaction' => $reaction]);
    return 'update';

}

function checkexist($device_hash, $id)
{
    $dbh = db_connect();
    $sql = 'SELECT reactions.reaction FROM reactions WHERE reactions.user_hash=:device_hash AND reactions.question_id=:id';

    $sth = $dbh->prepare($sql);
    $sth->execute([':id' => $id, ':device_hash' => $device_hash]);
    $res = $sth->fetch(PDO::FETCH_ASSOC);
    return intval($res['reaction'] ?? '0');
}