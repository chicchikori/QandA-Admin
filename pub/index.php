<!DOCTYPE html>
<html>

<head>
    <meta http-equiv="Content-Type" content="text/html;charset=UTF-8">
    <link rel="stylesheet" href="/style/index.css">
    <link rel="stylesheet" href="/style/pc.css" id="stylesheet">
    <title>0smash Q&A</title>
</head>

<body class="dark">
    <div class="title">
        <div class="darkmode" id="darkmode">
            <img src="/icon/dm.svg" id="dmIcon" alt="dm">
        </div>
        <h1>0Smash Q&A</h1>
    </div>
    <div class="main">
        <form method="post" class="form" id="formField">
            <div class="input">
                <text>Q</text>
                <textarea name="formTextarea" id="formTextarea" rows="1" placeholder="何か聞いてみよう！"></textarea>
            </div>
            <div class="submit" id="submitButton">
                <button type="submit"><text>送る</text></button>
            </div>
        </form>
        <div class="listControl">
            <div class="order">
                <text class="select" id="orderPopular">人気順</text>
                <text id="orderRecent">投稿順</text>
                <text id="yourQ">あなたのQ</text>
            </div>
            <div class="count">
                <img src="/icon/message.svg" alt="">
                <text></text>
            </div>
        </div>
        <div class="listView">
        </div>
    </div>
</body>
<script type="module" src="/js/QA/index.js"></script>

</html>