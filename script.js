// 🔥 Smart Elderly Care AI
// 🔥 เวอร์ชันแก้ครบ มือถือ + Skeleton + Telegram + CCTV

const video = document.getElementById("video");
const statusText = document.getElementById("status");
const datetime = document.getElementById("datetime");
const logs = document.getElementById("logs");

const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

const snapshotCanvas =
document.getElementById("snapshotCanvas");

const snapshotCtx =
snapshotCanvas.getContext("2d");

// 🔥 โหมด
let homeMode = true;
let bathroomMode = false;

// ⏰ เวลา
let fallStartTime = null;
let bathroomMissingStart = null;

// 🚨 แจ้งเตือน
let fallAlerted = false;
let bathroomAlerted = false;

// 🚽 ห้องน้ำ
let enteredBathroom = false;

// 📍 ตำแหน่งล่าสุด
let lastHipX = 0.5;

// 🚨 เสียง
const alarm = new Audio("siren.mp3");

alarm.loop = true;

// 🔥 Telegram
const token =
"8094073496:AAFXvE68SZ_rxa4NIkNE89UJilfGuIgP6Tc";

const chatId =
"8735147486";

// 📜 เพิ่ม Logs
function addLog(text){

    const now = new Date();

    const time =
    now.toLocaleTimeString("th-TH");

    const log =
    document.createElement("div");

    log.className =
    "log-item";

    log.innerHTML =
    `⏰ ${time} - ${text}`;

    logs.prepend(log);

}

// 🗑️ ล้าง Logs เที่ยงคืน
function autoClearLogs(){

    const now = new Date();

    if(
        now.getHours() === 0 &&
        now.getMinutes() === 0
    ){

        logs.innerHTML = "";

        addLog(
        "🗑️ ล้าง Logs อัตโนมัติ");

    }

}

setInterval(
    autoClearLogs,
    60000
);

// 🔊 เปิดเสียง
function enableSound(){

    alarm.play()
    .then(()=>{

        setTimeout(()=>{

            alarm.pause();

            alarm.currentTime = 0;

        },500);

    });

}

// 🛑 หยุดเสียง
function stopAlarm(){

    alarm.pause();

    alarm.currentTime = 0;

}

// 🏠 บ้าน
function toggleHomeMode(){

    homeMode = !homeMode;

    const btn =
    document.getElementById("homeBtn");

    if(homeMode){

        btn.innerHTML =
        "🏠 บ้าน ON";

        btn.style.background =
        "green";

    }else{

        btn.innerHTML =
        "🏠 บ้าน OFF";

        btn.style.background =
        "red";

    }

}

// 🚽 ห้องน้ำ
function toggleBathroomMode(){

    bathroomMode = !bathroomMode;

    const btn =
    document.getElementById("bathroomBtn");

    if(bathroomMode){

        btn.innerHTML =
        "🚽 ห้องน้ำ ON";

        btn.style.background =
        "green";

    }else{

        btn.innerHTML =
        "🚽 ห้องน้ำ OFF";

        btn.style.background =
        "red";

    }

}

// 📷 เปิดกล้อง
async function setupCamera(){

    try{

        const stream =
        await navigator.mediaDevices.getUserMedia({

            video:{
                facingMode:"environment",
                width:1280,
                height:720
            },

            audio:false

        });

        video.srcObject = stream;

        statusText.innerHTML =
        "✅ AI พร้อมใช้งาน";

        statusText.style.color =
        "#22c55e";

        addLog(
        "📷 เปิดกล้องสำเร็จ");

    }catch(error){

        console.log(error);

        statusText.innerHTML =
        "❌ เปิดกล้องไม่ได้";

        statusText.style.color =
        "red";

    }

}

setupCamera();

// 📹 เชื่อม CCTV
function connectCCTV(){

    const url =
    document.getElementById("cameraUrl").value;

    if(!url){

        alert("กรุณาใส่ URL กล้อง");

        return;

    }

    if(video.srcObject){

        const tracks =
        video.srcObject.getTracks();

        tracks.forEach(track=>track.stop());

    }

    video.srcObject = null;

    video.src = url;

    video.play();

    statusText.innerHTML =
    "📹 เชื่อม CCTV สำเร็จ";

    statusText.style.color =
    "#22c55e";

    addLog(
    "📹 เชื่อม CCTV สำเร็จ");

}

// 🤖 โหลด AI
const pose = new Pose({

    locateFile:(file)=>{

        return `https://cdn.jsdelivr.net/npm/@mediapipe/pose/${file}`;

    }

});

// ⚙️ ตั้งค่า
pose.setOptions({

    modelComplexity:1,

    smoothLandmarks:true,

    minDetectionConfidence:0.5,

    minTrackingConfidence:0.5

});

// 📸 Telegram
async function sendTelegramPhoto(caption){

    try{

        snapshotCanvas.width =
        video.videoWidth;

        snapshotCanvas.height =
        video.videoHeight;

        snapshotCtx.drawImage(

            video,
            0,
            0,
            snapshotCanvas.width,
            snapshotCanvas.height

        );

        snapshotCanvas.toBlob(

            async(blob)=>{

                const formData =
                new FormData();

                formData.append(
                    "chat_id",
                    chatId
                );

                formData.append(
                    "caption",
                    caption
                );

                formData.append(
                    "photo",
                    blob,
                    "fall.jpg"
                );

                await fetch(

`https://api.telegram.org/bot${token}/sendPhoto`,

                    {

                        method:"POST",

                        body:formData

                    }

                );

            },

            "image/jpeg"

        );

    }catch(err){

        console.log(err);

    }

}

// 🧠 AI วิเคราะห์
pose.onResults(results=>{

    // 🔥 มือถือแก้แล้ว
    canvas.width =
    video.clientWidth;

    canvas.height =
    video.clientHeight;

    ctx.clearRect(

        0,
        0,
        canvas.width,
        canvas.height

    );

    // ❌ ไม่พบคน
    if(!results.poseLandmarks){

        // 🚽 ห้องน้ำ
        if(

            bathroomMode &&
            !enteredBathroom &&
            lastHipX > 0.35 &&
            lastHipX < 0.65

        ){

            enteredBathroom = true;

            bathroomMissingStart =
            Date.now();

            addLog(
            "🚽 เข้าห้องน้ำ");

        }

        if(

            bathroomMode &&
            enteredBathroom

        ){

            const duration =
            Date.now() -
            bathroomMissingStart;

            const seconds =
            Math.floor(duration / 1000);

            statusText.innerHTML =
            `🚽 อยู่ในห้องน้ำ ${seconds}/5 วิ`;

            statusText.style.color =
            "orange";

            if(duration > 5000){

                statusText.innerHTML =
                "🚨 อยู่ในห้องน้ำนานผิดปกติ!";

                statusText.style.color =
                "red";

                if(!bathroomAlerted){

                    bathroomAlerted = true;

                    alarm.play();

                    addLog(
                    "🚨 ห้องน้ำผิดปกติ");

                    sendTelegramPhoto(

`🚨 ผู้สูงอายุอยู่ในห้องน้ำนานผิดปกติ!

📍 สถานที่:
ห้องน้ำ

⏰ เวลา:
${new Date().toLocaleTimeString("th-TH")}

📅 วันที่:
${new Date().toLocaleDateString("th-TH")}`

                    );

                }

            }

        }

        return;

    }

    // ✅ พบคน
    const shoulder =
    results.poseLandmarks[11];

    const hip =
    results.poseLandmarks[23];

    lastHipX = hip.x;

    // 🚪 ออกจากห้องน้ำ
    if(

        enteredBathroom &&
        hip.x > 0.35 &&
        hip.x < 0.65

    ){

        enteredBathroom = false;

        bathroomMissingStart = null;

        bathroomAlerted = false;

        stopAlarm();

        addLog(
        "🚪 ออกจากห้องน้ำ");

    }

    // 🦴 Skeleton
    for(const landmark of results.poseLandmarks){

        ctx.beginPath();

        ctx.arc(

            landmark.x * canvas.width,
            landmark.y * canvas.height,

            5,
            0,
            2 * Math.PI

        );

        ctx.fillStyle =
        "#00ff00";

        ctx.fill();

    }

    // 🦴 เส้น
    const connections = [

        [11,13],
        [13,15],

        [12,14],
        [14,16],

        [11,12],

        [11,23],
        [12,24],

        [23,24],

        [23,25],
        [25,27],

        [24,26],
        [26,28]

    ];

    for(const [a,b] of connections){

        const pointA =
        results.poseLandmarks[a];

        const pointB =
        results.poseLandmarks[b];

        ctx.beginPath();

        ctx.moveTo(

            pointA.x * canvas.width,
            pointA.y * canvas.height

        );

        ctx.lineTo(

            pointB.x * canvas.width,
            pointB.y * canvas.height

        );

        ctx.strokeStyle =
        "#00ff00";

        ctx.lineWidth = 3;

        ctx.stroke();

    }

// 🏠 ตรวจล้ม
if(homeMode){

    const bodyAngle =
    Math.abs(

        shoulder.y - hip.y

    );

    // 🚨 ล้ม
    if(bodyAngle < 0.20){

        if(!fallStartTime){

            fallStartTime =
            Date.now();

            addLog(
            "⚠️ เริ่มตรวจจับการล้ม");

        }

        const duration =
        Date.now() -
        fallStartTime;

        const seconds =
        Math.floor(duration / 1000);

        statusText.innerHTML =
        `⚠️ ตรวจจับการล้ม ${seconds}/10 วิ`;

        statusText.style.color =
        "orange";

        // 🔥 10 วิ
        if(duration > 10000){

            statusText.innerHTML =
            "🚨 ตรวจพบการล้ม!";

            statusText.style.color =
            "red";

            if(!fallAlerted){

                fallAlerted = true;

                alarm.play();

                addLog(
                "🚨 ตรวจพบการล้ม");

                sendTelegramPhoto(

`🚨 ตรวจพบการล้มผู้สูงอายุ!

📍 สถานที่:
ภายในบ้าน

⏰ เวลา:
${new Date().toLocaleTimeString("th-TH")}

📅 วันที่:
${new Date().toLocaleDateString("th-TH")}`

                );

            }

        }

    }else{

        fallStartTime = null;

        fallAlerted = false;

        stopAlarm();

    }

}
    // ✅ ปลอดภัย
    if(

        !fallStartTime &&
        !bathroomMissingStart

    ){

        statusText.innerHTML =
        "✅ ปลอดภัย";

        statusText.style.color =
        "#22c55e";

    }

});

// 🎥 Camera AI
const camera = new Camera(video,{

    onFrame:async()=>{

        await pose.send({

            image:video

        });

    },

    width:1280,
    height:720

});

camera.start();

// 📅 เวลา
function updateDateTime(){

    const now = new Date();

    const date =
    now.toLocaleDateString("th-TH");

    const time =
    now.toLocaleTimeString("th-TH");

    datetime.innerHTML =
    `📅 ${date} | ⏰ ${time}`;

}

setInterval(updateDateTime,1000);

updateDateTime();