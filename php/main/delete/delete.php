<?php
require_once(__DIR__ . "/../sql/db_connect.php");
function deleteQuestion($quuid, $device_hash)
{
    try {
        $dbh = db_connect();
        $sql = "UPDATE questions SET status='deleted' WHERE uuid=:uuid AND user_hash=:device_hash AND status<>'approved'";
        $sth = $dbh->prepare($sql);
        $sth->execute([":uuid" => $quuid, ":device_hash" => $device_hash]);
        if (!$sth) {
            http_response_code(500);
        }
        echo $sth->rowCount();
    } catch (PDOException $e) {
        http_response_code(500);
        echo '公開済みの質問は削除できません。';
    } finally {
        $dbh = null;
    }
}