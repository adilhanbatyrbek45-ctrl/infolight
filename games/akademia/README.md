# Код академиясы: Таң атпаған түн

ҰБТ информатика, 3–8 апталар (Python). Сиқырлы қамалдағы 3D оқиға: арбауды Python тілінде айтасың, код браузерде шынымен орындалады.

- 6 тарау, 49 тапсырма (кіріспе мен финалды қосқанда): типтер мен амалдар, жолдар мен тізімдер, шарт пен `for`, `while`, кестелер мен файлдар, функция, сұрыптау, рекурсия, BFS
- Үш түрлі соңы: `continue`, `break`, `return`
- Дуэль клубы: 241 сұрақ, апта бойынша не аралас, 10 сұрақтан
- Арбау дәптері: залдарға жасырылған 18 теория жазбасы
- Прогресс `localStorage` ішінде, кілті `akademia-v1`

## Файлдар

- `src/world.js` 3D қозғалтқыш, `src/rooms.js` залдар, `src/cast.js` кейіпкерлер
- `src/story.js` тараулар, `src/tasks.js` тапсырма түрлері мен Python, `src/game.js` мәзір, зал, соңғы таңдау, клуб
- `lines.js` дыбысталған мәтін, `quiz.js` клуб сұрақтары, `skulpt.min.js` Python
- Жинау: `cd src && npm i three@0.188 esbuild && npx esbuild game.js --bundle --minify --format=esm --target=es2020 --outfile=../game.js`

## Лицензиялар

three.js (MIT), Skulpt (MIT), 3D модельдер KayKit, Kay Lousberg (CC0), дауыстар ISSAI KazakhTTS (CC BY 4.0), музыка өзіміздікі, аспаптары FluidR3 GM (MIT), қаріптер Kurale, Alegreya Sans, Fira Code, Bad Script (OFL). Оқиға мен кейіпкерлер ойдан шығарылған.
