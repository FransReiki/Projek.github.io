let mathEquations = [];
let multiplicationWorksheet = [];
let divisionWorksheet = [];
let repeatQuestionWorksheet = [];

let currentQuestion = 0;
let currentWorksheetLength = 0;

let repeatStatus = false;
let batchOfRepeatQuestion = -1;

let currentSession = "multiplication";

let totalQuestion = 0;          // Total soal yang harus dikerjakan (termasuk remedi)
let answeredQuestion = 0;       // Jumlah soal yang sudah dijawab

let currentProgress = 0;

let startTime;

function generateQuestion(startFrom) {
    mathEquations = [];
    multiplicationWorksheet = [];
    divisionWorksheet = [];
    for (let firstFactor = startFrom; firstFactor <= 10; firstFactor++) {
        for (let secondFactor = firstFactor; secondFactor <= 10; secondFactor++) {
            let result = firstFactor * secondFactor;
            mathEquations.push([firstFactor, secondFactor, result]);
        }
    }

    let tempMultPool = [];
    let tempDivPool = [];

    for (let i = 0; i < mathEquations.length; i++) {
        let f1 = mathEquations[i][0];
        let f2 = mathEquations[i][1];
        let res = mathEquations[i][2];

        let qMult1 = `${f1} x ${f2}`;
        let qMult2 = `${f2} x ${f1}`;
        let pickMult = [qMult1, qMult2];
        tempMultPool.push(pickMult[Math.floor(Math.random() * 2)]);

        tempDivPool.push(`${res} : ${f1}`);
        if (f1 !== f2) {
            tempDivPool.push(`${res} : ${f2}`);
        }
    }

    for (let i = tempMultPool.length - 1; i > 0; i--) {
        let j = Math.floor(Math.random() * (i + 1));
        [tempMultPool[i], tempMultPool[j]] = [tempMultPool[j], tempMultPool[i]];
    }

    for (let i = tempDivPool.length - 1; i > 0; i--) {
        let j = Math.floor(Math.random() * (i + 1));
        [tempDivPool[i], tempDivPool[j]] = [tempDivPool[j], tempDivPool[i]];
    }

    for (let i = 0; i < tempMultPool.length; i++) {
        multiplicationWorksheet.push([tempMultPool[i]]);
    }
    for (let i = 0; i < tempDivPool.length; i++) {
        divisionWorksheet.push([tempDivPool[i]]);
    }
}

function checkResult(worksheetResult) {
    for (let i = 0; i < worksheetResult.length; i++) {
        if (worksheetResult[i].length === 2) {
            let tempQuestion = worksheetResult[i][0];
            let studentAnswer = worksheetResult[i][1];
            let tempSplit = tempQuestion.split(' ');

            let angka1 = parseInt(tempSplit[0]);
            let operator = tempSplit[1];
            let angka2 = parseInt(tempSplit[2]);

            let correctAnswer = operator === "x" ? (angka1 * angka2) : (angka1 / angka2);
            let result = correctAnswer === studentAnswer;
            worksheetResult[i].push(result);
        }
    }
}

function isRepeatQuestion(worksheetResult) {
    for (let i = 0; i < worksheetResult.length; i++) {
        if (worksheetResult[i][2] === false) return true;
    }
    return false;
}

function generateRepeatQuestion(worksheetResult) {
    let tempFalseAns = [];
    let tempQuestionList = [];

    // Ambil semua soal yang salah
    for (let i = 0; i < worksheetResult.length; i++) {
        if (worksheetResult[i][2] === false) {
            tempFalseAns.push(worksheetResult[i][0]);
        }
    }

    // Acak soal yang salah
    for (let i = tempFalseAns.length - 1; i > 0; i--) {
        let j = Math.floor(Math.random() * (i + 1));
        [tempFalseAns[i], tempFalseAns[j]] =
            [tempFalseAns[j], tempFalseAns[i]];
    }

    // Masukkan soal salah ke worksheet remedi
    for (let i = 0; i < tempFalseAns.length; i++) {
        tempQuestionList.push([tempFalseAns[i]]);
    }

    // Simpan batch remedi
    repeatQuestionWorksheet.push(tempQuestionList);

    // Naikkan nomor batch
    batchOfRepeatQuestion++;

    // Kembalikan jumlah soal remedi
    return tempQuestionList.length;
}

function displayQuestion() {
    if (repeatStatus) {
        return repeatQuestionWorksheet[batchOfRepeatQuestion][currentQuestion][0];
    } else {
        return currentSession === "multiplication"
            ? multiplicationWorksheet[currentQuestion][0]
            : divisionWorksheet[currentQuestion][0];
    }
}

function inputAnswer(answer) {
    answeredQuestion++;

    if (repeatStatus) {
        repeatQuestionWorksheet[batchOfRepeatQuestion][currentQuestion].push(answer);
    } else {
        if (currentSession === "multiplication") {
            multiplicationWorksheet[currentQuestion].push(answer);
        } else {
            divisionWorksheet[currentQuestion].push(answer);
        }
    }
}

function formatWaktu(dateObj) {
    let jam = String(dateObj.getHours()).padStart(2, '0');
    let menit = String(dateObj.getMinutes()).padStart(2, '0');
    let detik = String(dateObj.getSeconds()).padStart(2, '0');
    return `${jam}:${menit}:${detik}`;
}

function controlPanelPerkalian() {
    document.getElementById("startPage").style.display = "none";
    document.getElementById("quizPage").style.display = "block";

    // Mulai waktu
    startTime = new Date();

    // Reset state sesi perkalian
    currentSession = "multiplication";
    currentQuestion = 0;
    currentProgress = 0;

    repeatStatus = false;
    repeatQuestionWorksheet = [];
    batchOfRepeatQuestion = -1;

    // Generate soal perkalian
    generateQuestion(2);

    currentWorksheetLength = multiplicationWorksheet.length;

    // Total soal awal = jumlah soal perkalian
    totalQuestion = currentWorksheetLength;

    // answeredQuestion TIDAK di-reset di sini
    // karena ini adalah counter total soal yang sudah dijawab.
    // Reset dilakukan oleh restart() saat memulai permainan baru.

    document.getElementById("progress").innerHTML =
        `${answeredQuestion}/${totalQuestion} Soal`;

    document.getElementById("question").innerHTML =
        `<h3>Sesi 1: Perkalian</h3>` + displayQuestion();

    let answerInput = document.getElementById("answer");

    if (answerInput) {
        answerInput.value = "";
        answerInput.style.display = "inline-block";
        answerInput.focus();
    }

    let nextButton = document.getElementById("nextButton");

    if (nextButton) {
        nextButton.style.display = "inline-block";
    }
}

function controlPanelDivision() {
    // Pindah ke sesi pembagian
    currentSession = "division";

    // Mulai dari soal pertama pembagian
    currentQuestion = 0;
    currentProgress = 0;

    // Pembagian dimulai sebagai sesi normal,
    // bukan remedi dari sesi sebelumnya.
    repeatStatus = false;
    repeatQuestionWorksheet = [];
    batchOfRepeatQuestion = -1;

    // Gunakan worksheet pembagian yang sudah dibuat
    currentWorksheetLength = divisionWorksheet.length;

    // Total soal = jumlah soal yang harus dikerjakan
    // pada sesi pembagian.
    //
    // answeredQuestion TIDAK di-reset karena ini adalah
    // counter total soal yang sudah dijawab sepanjang kuis.
    totalQuestion = answeredQuestion + currentWorksheetLength;

    document.getElementById("answer").style.display = "inline-block";

    let nextButton = document.getElementById("nextButton");

    if (nextButton) {
        nextButton.style.display = "inline-block";
    }

    document.getElementById("progress").innerHTML =
        `${answeredQuestion}/${totalQuestion} Soal`;

    document.getElementById("question").innerHTML =
        `<h3>Sesi 2: Pembagian</h3>` + displayQuestion();

    let answerInput = document.getElementById("answer");

    if (answerInput) {
        answerInput.value = "";
        answerInput.focus();
    }
}

function next() {

    let answerInput = document.getElementById("answer");
    let answer = parseInt(answerInput.value);

    if (isNaN(answer)) {
        alert("Tolong Isi kotak Jawaban");
        answerInput.focus();
        return;
    }

    // Tentukan worksheet yang sedang aktif
    let activeWorksheet = repeatStatus
        ? repeatQuestionWorksheet[batchOfRepeatQuestion]
        : (currentSession === "multiplication"
            ? multiplicationWorksheet
            : divisionWorksheet);

    // Ambil soal yang sedang dikerjakan
    let currentQuestionData = activeWorksheet[currentQuestion];
    let questionText = currentQuestionData[0];

    // Pecah soal untuk menentukan jawaban benar
    let tempSplit = questionText.split(' ');

    let angka1 = parseInt(tempSplit[0]);
    let operator = tempSplit[1];
    let angka2 = parseInt(tempSplit[2]);

    let correctAnswer =
        operator === "x"
            ? angka1 * angka2
            : angka1 / angka2;

    // Cek apakah jawaban benar
    let isCorrect = correctAnswer === answer;

    // Simpan jawaban
    inputAnswer(answer);

    // Jawaban sudah selesai dikerjakan
    currentProgress++;

    // Kalau jawaban SALAH,
    // langsung tambahkan 1 soal ke total soal.
    if (!isCorrect) {
        totalQuestion++;
    }

    // Kosongkan input
    answerInput.value = "";

    // ==========================================
    // JIKA SOAL TERAKHIR
    // ==========================================

    if (currentQuestion === currentWorksheetLength - 1) {

        // Periksa seluruh worksheet
        checkResult(activeWorksheet);

        // ==========================================
        // ADA SOAL SALAH → REMEDI
        // ==========================================

        if (isRepeatQuestion(activeWorksheet)) {

            // Buat daftar soal yang salah
            // untuk dikerjakan sebagai remedi
            generateRepeatQuestion(activeWorksheet);

            repeatStatus = true;
            currentQuestion = 0;

            currentWorksheetLength =
                repeatQuestionWorksheet[batchOfRepeatQuestion].length;

            document.getElementById("progress").innerHTML =
                `${answeredQuestion}/${totalQuestion} Soal`;

            alert(
                "Ada jawaban yang salah. " +
                "Mari ulangi soal yang salah!"
            );

            let title = currentSession === "multiplication"
                ? "Sesi 1: Perkalian (Remedi)"
                : "Sesi 2: Pembagian (Remedi)";

            document.getElementById("question").innerHTML =
                `<h3>${title}</h3>` + displayQuestion();

            answerInput.focus();

        }

        // ==========================================
        // SEMUA SOAL BENAR
        // ==========================================

        else {

            // ==========================================
            // PERKALIAN SELESAI
            // ==========================================

            if (currentSession === "multiplication") {

                document.getElementById("progress").innerHTML = "";

                document.getElementById("answer").style.display =
                    "none";

                let nextButton =
                    document.getElementById("nextButton");

                if (nextButton) {
                    nextButton.style.display = "none";
                }

                document.getElementById("question").innerHTML = `
                    <p style="color:green;font-weight:bold">
                        Sesi Perkalian Selesai dengan Sempurna!
                    </p>

                    <button onclick="controlPanelDivision()">
                        Lanjut ke Sesi Pembagian
                    </button>
                `;
            }

            // ==========================================
            // PEMBAGIAN SELESAI
            // ==========================================

            else {

                document.getElementById("progress").innerHTML = "";

                printFinalResult();
            }
        }

    }

    // ==========================================
    // MASIH ADA SOAL BERIKUTNYA
    // ==========================================

    else {

        currentQuestion++;

        document.getElementById("progress").innerHTML =
            `${answeredQuestion}/${totalQuestion} Soal`;

        let title = currentSession === "multiplication"
            ? "Sesi 1: Perkalian"
            : "Sesi 2: Pembagian";

        if (repeatStatus) {
            title += " (Remedi)";
        }

        document.getElementById("question").innerHTML =
            `<h3>${title}</h3>` + displayQuestion();

        answerInput.focus();
    }

    // Simpan progress
    saveProgress();
}


function printFinalResult() {
    let endTime = new Date();

    let totalDetik = Math.floor((endTime - startTime) / 1000);
    let menitDurasi = Math.floor(totalDetik / 60);
    let detikDurasi = totalDetik % 60;

    // Sembunyikan halaman kuis
    document.getElementById("quizPage").style.display = "none";

    // Tampilkan halaman hasil
    document.getElementById("resultPage").style.display = "block";

    // Tampilkan hasil akhir
    document.getElementById("correct").innerHTML = `
        🎉 Selesai! 🎉<br><br>

        Waktu Mulai: <strong>${formatWaktu(startTime)}</strong><br>
        Waktu Selesai: <strong>${formatWaktu(endTime)}</strong><br>
        Durasi: <strong>${menitDurasi} menit ${detikDurasi} detik</strong><br>
        Total Soal: <strong>${answeredQuestion}</strong> soal
    `;

    document.getElementById("wrong").innerHTML =
        "Silakan pilih <b>Lihat Tabel Hasil</b> atau <b>Main Lagi</b>.";

    // Hapus progress karena permainan sudah selesai
    localStorage.removeItem("quizProgress");
}

document.addEventListener("DOMContentLoaded", () => {

    // Cek apakah ada progress yang tersimpan
    if (loadProgress()) {

        document.getElementById("startPage").style.display = "none";
        document.getElementById("quizPage").style.display = "block";

        document.getElementById("progress").innerHTML =
            `${answeredQuestion}/${totalQuestion} Soal`;

        let title =
            currentSession === "multiplication"
                ? "Sesi 1: Perkalian"
                : "Sesi 2: Pembagian";

        if (repeatStatus) {
            title += " (Remedi)";
        }

        document.getElementById("question").innerHTML =
            `<h3>${title}</h3>` + displayQuestion();
    }

    // Event tombol Enter
    let answerInput = document.getElementById("answer");

    if (answerInput) {
        answerInput.focus();

        answerInput.addEventListener("keydown", function (event) {

            if (event.key === "Enter") {

                let activeButton = document.querySelector("#quizPage button");

                if (activeButton && activeButton.style.display !== "none") {
                    event.preventDefault();
                    next();
                }

            }

        });

    }

});

// Tambahkan ini di main.js agar tombol "Mulai Pembagian" di awal bisa langsung bekerja
function controlPanelPembagianLangsung() {
    document.getElementById("startPage").style.display = "none";
    document.getElementById("quizPage").style.display = "block";

    // Mulai waktu
    startTime = new Date();

    // Reset state permainan
    currentSession = "division";
    currentQuestion = 0;
    currentProgress = 0;

    repeatStatus = false;
    repeatQuestionWorksheet = [];
    batchOfRepeatQuestion = -1;

    // Generate soal
    generateQuestion(2);

    // Tentukan panjang worksheet pembagian
    currentWorksheetLength = divisionWorksheet.length;

    // Karena mulai langsung dari pembagian,
    // total soal = jumlah soal pembagian
    totalQuestion = currentWorksheetLength;

    // Tampilkan input dan tombol Next
    let answerInput = document.getElementById("answer");

    if (answerInput) {
        answerInput.value = "";
        answerInput.style.display = "inline-block";
    }

    let nextButton = document.getElementById("nextButton");

    if (nextButton) {
        nextButton.style.display = "inline-block";
    }

    // Tampilkan progress
    document.getElementById("progress").innerHTML =
        `${answeredQuestion}/${totalQuestion} Soal`;

    // Tampilkan soal pertama
    document.getElementById("question").innerHTML =
        `<h3>Sesi 2: Pembagian</h3>` + displayQuestion();

    if (answerInput) {
        answerInput.focus();
    }
}

// Update fungsi ini di main.js agar ID-nya merujuk ke tableResultPage
function tableResult() {
    document.getElementById("resultPage").style.display = "none";
    document.getElementById("tableResultPage").style.display = "block";

    let tableBody = document.getElementById("tableQuestion");
    tableBody.innerHTML = "";

    let no = 1;

    multiplicationWorksheet.forEach(item => {
        if (item !== undefined) { // PERBAIKAN: Validasi data array baris kuis
            tableBody.innerHTML += `
                <tr>
                    <td>${no++}</td>
                    <td>${item[0]}</td>
                    <td>${item[1]}</td>
                    <td>${item[2] ? "✅ Benar" : "❌ Salah"}</td>
                </tr>
            `;
        }
    });

    divisionWorksheet.forEach(item => {
        if (item !== undefined) { // PERBAIKAN: Validasi data array baris kuis
            tableBody.innerHTML += `
                <tr>
                    <td>${no++}</td>
                    <td>${item[0]}</td>
                    <td>${item[1]}</td>
                    <td>${item[2] ? "✅ Benar" : "❌ Salah"}</td>
                </tr>
            `;
        }
    });
}


// Update fungsi ini di main.js agar ikut mereset halaman tabel baru
function restart() {
    // =========================
    // RESET DATA SOAL
    // =========================

    mathEquations = [];
    multiplicationWorksheet = [];
    divisionWorksheet = [];
    repeatQuestionWorksheet = [];

    // =========================
    // RESET STATUS PENGERJAAN
    // =========================

    currentQuestion = 0;
    currentWorksheetLength = 0;

    repeatStatus = false;
    batchOfRepeatQuestion = -1;

    currentSession = "multiplication";

    // =========================
    // RESET PROGRESS
    // =========================

    totalQuestion = 0;
    answeredQuestion = 0;
    currentProgress = 0;

    startTime = null;

    // =========================
    // RESET TAMPILAN HALAMAN
    // =========================

    document.getElementById("resultPage").style.display = "none";
    document.getElementById("tableResultPage").style.display = "none";
    document.getElementById("quizPage").style.display = "none";
    document.getElementById("startPage").style.display = "block";

    document.getElementById("progress").innerHTML = "";
    document.getElementById("question").innerHTML = "";

    // =========================
    // RESET INPUT JAWABAN
    // =========================

    let answerInput = document.getElementById("answer");

    if (answerInput) {
        answerInput.value = "";
        answerInput.style.display = "inline-block";
    }

    // =========================
    // TAMPILKAN KEMBALI TOMBOL NEXT
    // =========================

    let nextButton = document.getElementById("nextButton");

    if (nextButton) {
        nextButton.style.display = "inline-block";
    }

    // =========================
    // HAPUS DATA PROGRESS LAMA
    // =========================

    localStorage.removeItem("quizProgress");
}


function saveProgress() {
    const data = {
        // Status sesi
        currentSession: currentSession,
        currentQuestion: currentQuestion,
        currentWorksheetLength: currentWorksheetLength,

        // Progress
        answeredQuestion: answeredQuestion,
        totalQuestion: totalQuestion,
        currentProgress: currentProgress,

        // Status remedi
        repeatStatus: repeatStatus,
        batchOfRepeatQuestion: batchOfRepeatQuestion,

        // Data worksheet
        multiplicationWorksheet: multiplicationWorksheet,
        divisionWorksheet: divisionWorksheet,
        repeatQuestionWorksheet: repeatQuestionWorksheet,

        // Waktu mulai
        startTime: startTime
    };

    localStorage.setItem(
        "quizProgress",
        JSON.stringify(data)
    );
}
function loadProgress() {

    const savedData = localStorage.getItem("quizProgress");

    if (!savedData) {
        return false;
    }

    const data = JSON.parse(savedData);

    // Status sesi
    currentSession = data.currentSession;
    currentQuestion = data.currentQuestion;
    currentWorksheetLength = data.currentWorksheetLength;

    // Progress
    answeredQuestion = data.answeredQuestion;
    totalQuestion = data.totalQuestion;

    // currentProgress mungkin belum ada
    // pada data lama, jadi gunakan answeredQuestion
    // sebagai fallback.
    currentProgress =
        data.currentProgress !== undefined
            ? data.currentProgress
            : answeredQuestion;

    // Status remedi
    repeatStatus = data.repeatStatus;
    batchOfRepeatQuestion = data.batchOfRepeatQuestion;

    // Data worksheet
    multiplicationWorksheet = data.multiplicationWorksheet;
    divisionWorksheet = data.divisionWorksheet;
    repeatQuestionWorksheet = data.repeatQuestionWorksheet;

    // Pulihkan waktu mulai
    startTime = data.startTime
        ? new Date(data.startTime)
        : new Date();

    return true;
}

function backToResult() {
    document.getElementById("tableResultPage").style.display = "none";
    document.getElementById("resultPage").style.display = "block";
}

function debugResult() {
    startTime = new Date(Date.now() - 1000 * 60 * 15);
    answeredQuestion = 57;
    printFinalResult();
}