<?php

date_default_timezone_set('UTC');
require_once(__DIR__ . '/../sql/db_connect.php');

// date_default_timezone_set('Asia/Tokyo');

function getQuestions($device_hash)
{
    $dbh = db_connect();
    $sql = 'SELECT questions.status, questions.id as qid, questions.uuid as quuid, questions.text as qtext, questions.created_at as qcreated_at, questions.updated_at as qupdated_at,  questions.user_hash, answer.id as aid, answer.uuid as auuid, answer.text as atext, answer.created_at as acreated_at, answer.updated_at as aupdated_at FROM questions LEFT OUTER JOIN answer on answer.question_id=questions.id WHERE questions.status IN (\'approved\',\'pending\');';
    $sth = $dbh->prepare($sql);
    $sth->execute();
    $data = [];
    while ($row = $sth->fetch(PDO::FETCH_ASSOC)) {
        $res = converter($row, $device_hash, $dbh);
        if ($res !== null) {
            $data[] = $res;
        }
    }
    return json_encode($data);
}

function converter(mixed $row, $device_hash, $dbh)
{
    $answer = [];
    $row['aid'] === null ?
        $answer = [
            'uuid' => 0,
            'created_date' => '2026-03-20T12:00:00+09:00',
            'updated_at' => '2026-03-20T12:00:00+09:00',
            'text' => '未回答',
        ] :
        $answer = [
            'uuid' => $row['auuid'],
            'created_date' => datetimeConv($row['acreated_at']),
            'updated_at' => datetimeConv($row['aupdated_at']),
            'text' => $row['atext'],
        ];

    $rectionSql = 'SELECT reactions.reaction FROM reactions WHERE reactions.user_hash=:device_hash AND reactions.question_id=:id';
    $rectionSth = $dbh->prepare($rectionSql);
    $rectionSth->execute([':device_hash' => $device_hash, 'id' => $row['qid']]);
    $reactionRow = $rectionSth->fetch(PDO::FETCH_ASSOC);

    $reaction = intval($reactionRow['reaction'] ?? '0');

    $scoresql = 'SELECT SUM(reaction) FROM reactions WHERE reactions.question_id=:id';
    $scoreSth = $dbh->prepare($scoresql);
    $scoreSth->execute([':id' => $row['qid']]);
    $scoreRow = $scoreSth->fetch(PDO::FETCH_ASSOC);
    $score = intval($scoreRow['SUM(reaction)'] ?? '0');
    $isMe = $row['user_hash'] === $device_hash;
    if (!$isMe && $row['status'] !== 'approved') {
        return null;
    }
    $data = [
        'meta' => [
            'score' => $score,
            'reaction' => $reaction,
            'is_answered' => $row['aid'] !== null,
            'status' => ($row['status'] ?? '')
        ],
        'question' => [
            'uuid' => $row['quuid'],
            'created_at' => datetimeConv($row['qcreated_at']),
            'updated_at' => datetimeConv($row['qupdated_at']),
            'text' => $row['qtext'],
            'is_you' => $isMe
        ],
        'answer' => $answer

    ];
    return $data;
}

function datetimeConv($date)
{
    if ($date !== null) {
        $date = new DateTime($date, new DateTimeZone('Asia/Tokyo'));
        $date->setTimezone(new DateTimeZone('UTC'));

        return $date->format("c");
    }

}