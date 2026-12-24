// ==========================================
// 1. НАСТРОЙКА КАЛЕНДАРЕЙ
// ==========================================

flatpickr(".date-picker", {
    dateFormat: "d/m/Y",
    locale: "ru",
    allowInput: true
});

flatpickr(".time-picker", {
    enableTime: true,
    noCalendar: true,
    dateFormat: "H:i",
    time_24hr: true,
    allowInput: true
});


// ==========================================
// 2. АВТОМАТИЧЕСКАЯ ДАТА ЗАЯВЛЕНИЯ
// ==========================================

const today = new Date();

const day = String(today.getDate()).padStart(2, "0");
const month = String(today.getMonth() + 1).padStart(2, "0");
const year = today.getFullYear();

document.getElementById("applicationDate").value =
    `${day}/${month}/${year}`;


// ==========================================
// 3. ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ
// ==========================================

// Преобразование даты из ДД/ММ/ГГГГ в ДД.ММ.ГГГГ

// Разделение даты на день, месяц и год

function splitDate(date) {
    const [day, month, year] = date.split("/");

    const months = [
        "января",
        "февраля",
        "марта",
        "апреля",
        "мая",
        "июня",
        "июля",
        "августа",
        "сентября",
        "октября",
        "ноября",
        "декабря"
    ];

    return {
    day: day,
    month: months[Number(month) - 1],
    year: year.slice(-2)
    };
}
// Разделение времени на часы и минуты

function splitTime(time) {
    const [hours, minutes] = time.split(":");

    return {
        hours: hours,
        minutes: minutes
    };
}

// Разбиение длинного текста на строки

function wrapText(text, font, fontSize, maxWidth) {

    const words = text.split(" ");
    const lines = [];

    let currentLine = "";

    for (const word of words) {

        const testLine = currentLine
            ? currentLine + " " + word
            : word;

        const width = font.widthOfTextAtSize(testLine, fontSize);

        if (width > maxWidth && currentLine) {
            lines.push(currentLine);
            currentLine = word;
        } else {
            currentLine = testLine;
        }
    }

    if (currentLine) {
        lines.push(currentLine);
    }

    return lines;
}


// ==========================================
// 4. ГЕНЕРАЦИЯ PDF
// ==========================================

async function generatePDF(data) {

    // Загружаем исходный бланк

    const pdfResponse = await fetch("template.pdf");
    const pdfBytes = await pdfResponse.arrayBuffer();

    const pdfDoc = await PDFLib.PDFDocument.load(pdfBytes);

    // Подключаем поддержку кириллицы

    pdfDoc.registerFontkit(fontkit);

    const fontResponse = await fetch("DejaVuSans.ttf");
    const fontBytes = await fontResponse.arrayBuffer();

    const font = await pdfDoc.embedFont(fontBytes);

    // Получаем страницу
    // ==========================================
    // 5. НАСТРОЙКА PDF
    // ==========================================

    // Получаем страницу

    const page = pdfDoc.getPages()[0];


    // ==========================================
    // НАСТРОЙКИ ШРИФТА
    // ==========================================

    const FONT_SIZE = 11;
    const SMALL_FONT_SIZE = 10;


    // ==========================================
    // КООРДИНАТЫ ТЕКСТА
    // ==========================================

    const POSITIONS = {

        // --------------------------------------
        // 1. ДАННЫЕ ЗАЯВИТЕЛЯ
        // --------------------------------------

        parentName: {
            x: 340,
            y: 651
        },

        parentStatus: {
            x: 410,
            y: 621
        },

        phone: {
            x: 375,
            y: 592
        },


        // --------------------------------------
        // 2. ДАННЫЕ РЕБЁНКА
        // --------------------------------------

        childName: {
            x: 70,
            y: 475
        },

        childClass: {
            x: 273,
            y: 475
        },


        // --------------------------------------
        // 3. ДАТА И ВРЕМЯ ВЫХОДА
        // --------------------------------------

        departureDay: {
            x: 424,
            y: 475
        },

        departureMonth: {
            x: 452,
            y: 475
        },

        departureYear: {
            x: 525,
            y: 475
        },
        // --------------------------------------
// ВРЕМЯ ВЫХОДА
// --------------------------------------

        departureHours: {
            x: 60,
            y: 446
        },

        departureMinutes: {
            x: 127,
            y: 446
        },


        // --------------------------------------
        // ВРЕМЯ ВОЗВРАЩЕНИЯ
        // --------------------------------------

        returnHours: {
            x: 350,
            y: 446
        },

        returnMinutes: {
            x: 420,
            y: 446
        },

        returnHoursBottom: {
            x: 60,
            y: 338
        },

        returnMinutesBottom: {
            x: 128,
            y: 338
        },

        returnDay: {
            x: 223,
            y: 446
        },

        returnMonth: {
            x: 253,
            y: 446
        },

        returnYear: {
            x: 316,
            y: 446
        },

        returnDayBottom: {
            x: 412,
            y: 355
        },

        returnMonthBottom: {
            x: 442,
            y: 355
        },

        returnYearBottom: {
            x: 518,
            y: 355
        },



        // --------------------------------------
        // 5. ПРИЧИНА И АДРЕС
        // --------------------------------------

        reason: {
            x: 127,
            y: 428
        },

        address: {
            x: 127,
            y: 392
        },


        // --------------------------------------
        // 6. ДАТА СОСТАВЛЕНИЯ ЗАЯВЛЕНИЯ
        // --------------------------------------

        applicationDay: {
            x: 62,
            y: 193
        },

        applicationMonth: {
            x: 93,
            y: 193
        },

        applicationYear: {
            x: 189,
            y: 193
        },


        // --------------------------------------
        // 7. РАСШИФРОВКА ПОДПИСИ
        // --------------------------------------

        signatureName: {
            x: 418,
            y: 193
        }

    };


    // ==========================================
    // ДОПОЛНИТЕЛЬНЫЕ НАСТРОЙКИ
    // ==========================================

    const TEXT_SETTINGS = {

        reasonWidth: 480,
        addressWidth: 480,

        reasonLineSpacing: 15,
        addressLineSpacing: 15

    };


    // ==========================================
    // ФУНКЦИИ РАЗМЕЩЕНИЯ ТЕКСТА
    // ==========================================


    // Обычное размещение текста

    function write(text, x, y, size = FONT_SIZE) {

        page.drawText(String(text), {

            x: x,
            y: y,

            size: size,

            font: font,

            color: PDFLib.rgb(0, 0, 0)

        });

    }


    // Размещение текста по готовым координатам

    function writeAt(text, position, size = FONT_SIZE) {

        write(
            text,
            position.x,
            position.y,
            size
        );

    }


    // Размещение даты по трём отдельным координатам

    function writeDate(date, dayPosition, monthPosition, yearPosition) {

        const parts = splitDate(date);

        writeAt(parts.day, dayPosition, SMALL_FONT_SIZE);

        writeAt(parts.month, monthPosition, SMALL_FONT_SIZE);

        writeAt(parts.year, yearPosition, SMALL_FONT_SIZE);

    }

// Размещение времени по отдельным координатам

    function writeTime(time, hoursPosition, minutesPosition) {

        const parts = splitTime(time);

        writeAt(parts.hours, hoursPosition, SMALL_FONT_SIZE);

        writeAt(parts.minutes, minutesPosition, SMALL_FONT_SIZE);

    }


    // Получение инициалов заявителя

    function getInitials(fullName) {

        const parts = fullName.trim().split(/\s+/);

        if (parts.length < 3) {
            return fullName;
        }

        return `${parts[0]} ${parts[1][0]}.${parts[2][0]}.`;

    }


    // ==========================================
    // 6. РАЗМЕЩЕНИЕ ДАННЫХ
    // ==========================================


    // ------------------------------------------
    // ЗАЯВИТЕЛЬ
    // ------------------------------------------

    writeAt(data.parentName, POSITIONS.parentName);

    writeAt(data.parentStatus, POSITIONS.parentStatus, SMALL_FONT_SIZE);

    writeAt(data.phone, POSITIONS.phone);


    // ------------------------------------------
    // РЕБЁНОК
    // ------------------------------------------

    writeAt(data.childName, POSITIONS.childName);

    writeAt(data.childClass, POSITIONS.childClass);


    // ------------------------------------------
    // ДАТА И ВРЕМЯ ВЫХОДА
    // ------------------------------------------

    writeDate(
        data.departureDate,
        POSITIONS.departureDay,
        POSITIONS.departureMonth,
        POSITIONS.departureYear
    );


    
    writeTime(
        data.departureTime,
        POSITIONS.departureHours,
        POSITIONS.departureMinutes
    );


    // ------------------------------------------
    // ВРЕМЯ ВОЗВРАЩЕНИЯ
    // ------------------------------------------

    writeTime(
        data.returnTime,
        POSITIONS.returnHours,
        POSITIONS.returnMinutes
    );


    writeTime(
        data.returnTime,
        POSITIONS.returnHoursBottom,
        POSITIONS.returnMinutesBottom
    );


    // ------------------------------------------
    // ПРИЧИНА ВЫХОДА
    // ------------------------------------------

    const reasonLines = wrapText(
        data.reason,
        font,
        FONT_SIZE,
        TEXT_SETTINGS.reasonWidth
    );

    let reasonY = POSITIONS.reason.y;

    for (const line of reasonLines) {

        write(
            line,
            POSITIONS.reason.x,
            reasonY
        );

        reasonY -= TEXT_SETTINGS.reasonLineSpacing;

    }


    // ------------------------------------------
    // АДРЕС
    // ------------------------------------------

    const addressLines = wrapText(
        data.address,
        font,
        FONT_SIZE,
        TEXT_SETTINGS.addressWidth
    );

    let addressY = POSITIONS.address.y;

    for (const line of addressLines) {

        write(
            line,
            POSITIONS.address.x,
            addressY
        );

        addressY -= TEXT_SETTINGS.addressLineSpacing;

    }


    // ------------------------------------------
    // ДАТА ВОЗВРАЩЕНИЯ ВНИЗУ ДОКУМЕНТА
    // ------------------------------------------

    writeDate(
        data.returnDate,
        POSITIONS.returnDay,
        POSITIONS.returnMonth,
        POSITIONS.returnYear
    );

    writeDate(
        data.returnDate,
        POSITIONS.returnDayBottom,
        POSITIONS.returnMonthBottom,
        POSITIONS.returnYearBottom
    );



    // ------------------------------------------
    // ДАТА СОСТАВЛЕНИЯ ЗАЯВЛЕНИЯ
    // ------------------------------------------

    writeDate(
        data.applicationDate,
        POSITIONS.applicationDay,
        POSITIONS.applicationMonth,
        POSITIONS.applicationYear
    );


    // ------------------------------------------
    // РАСШИФРОВКА ПОДПИСИ
    // ------------------------------------------

    writeAt(
        getInitials(data.parentName),
        POSITIONS.signatureName,
        SMALL_FONT_SIZE
    );

    // ======================================
    // 6. СОХРАНЕНИЕ ДОКУМЕНТА
    // ======================================

    const result = await pdfDoc.save();

    const blob = new Blob([result], {
        type: "application/pdf"
    });

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;
    link.download = "Заявление.pdf";

    link.click();

    URL.revokeObjectURL(url);
}


// ==========================================
// 7. ОБРАБОТКА ФОРМЫ
// ==========================================

document.getElementById("statementForm").addEventListener(
    "submit",
    async function(event) {

        event.preventDefault();

        const message = document.getElementById("message");
        const button = document.getElementById("generateButton");

        const data = {

            parentName: document.getElementById("parentName").value.trim(),

            parentStatus: document.getElementById("parentStatus").value,

            phone: document.getElementById("phone").value.trim(),

            childName: document.getElementById("childName").value.trim(),

            childClass: document.getElementById("childClass").value.trim(),

            departureDate: document.getElementById("departureDate").value,

            departureTime: document.getElementById("departureTime").value,

            returnDate: document.getElementById("returnDate").value,

            returnTime: document.getElementById("returnTime").value,

            reason: document.getElementById("reason").value.trim(),

            address: document.getElementById("address").value.trim(),

            applicationDate: document.getElementById("applicationDate").value

        };


        // Проверяем даты

        const departure = new Date(
            ...data.departureDate.split("/").reverse().map(Number).map((v, i) =>
                i === 1 ? v - 1 : v
            ),
            ...data.departureTime.split(":").map(Number)
        );

        const returning = new Date(
            ...data.returnDate.split("/").reverse().map(Number).map((v, i) =>
                i === 1 ? v - 1 : v
            ),
            ...data.returnTime.split(":").map(Number)
        );

        if (returning <= departure) {

            message.textContent =
                "Ошибка: возвращение должно быть позже выхода.";

            message.style.color = "#c0392b";

            return;
        }


        // Запускаем генерацию

        button.disabled = true;
        button.textContent = "Формирование...";

        try {

            await generatePDF(data);

            message.textContent = "Заявление успешно сформировано!";

            message.style.color = "#24834a";

        } catch (error) {

            console.error(error);

            message.textContent =
                "Не удалось сформировать PDF. Проверьте подключение файлов.";

            message.style.color = "#c0392b";

        } finally {

            button.disabled = false;
            button.textContent = "Сформировать заявление PDF";

        }

    }
);