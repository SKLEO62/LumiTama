# LumiTama: сборка APK на Windows 11

## Самый простой способ: GitHub Actions

1. Распакуйте ZIP. Откройте папку `LumiTama-Android`.
2. Создайте пустой репозиторий GitHub (или откройте свой `SKLEO62/LumiTama`).
3. Загрузите **содержимое** папки `LumiTama-Android` в корень репозитория. В корне GitHub должны быть `settings.gradle.kts`, `build.gradle.kts`, `app/`, `.github/` и `README.md`, а не ещё одна вложенная папка `LumiTama-Android`.
4. Сделайте commit в ветку `main` или `master`.
5. Откройте вкладку **Actions**. Разрешите запуск workflows, если GitHub попросит.
6. Выберите **Build LumiTama APK** → **Run workflow**.
7. Дождитесь зелёного статуса. Внизу страницы запуска скачайте **LumiTama-Android-APKs**.
8. Распакуйте скачанный artifact ZIP.
   - `LumiTama-debug.apk` — для установки и тестирования на телефоне.
   - `LumiTama-release-unsigned.apk` — неподписанная release-сборка; для публикации её нужно подписать своим ключом.

## Сборка локально через Android Studio

1. Установите Android Studio на Windows 11.
2. В SDK Manager установите Android SDK Platform 35 и Android SDK Build-Tools 35.0.0.
3. Установите JDK 17 (Android Studio обычно поставляет совместимый JBR).
4. Установите Gradle 8.9 и добавьте `gradle` в PATH. В этой поставке намеренно нет бинарного `gradle-wrapper.jar`, поэтому локальная командная сборка запускается установленным Gradle.
5. В Android Studio выберите **Open** и укажите папку `LumiTama-Android`.
6. Дождитесь синхронизации проекта. Если IDE предложит выбрать Gradle JDK, укажите JDK 17.
7. Откройте Terminal в Android Studio и выполните:

```powershell
gradle --version
gradle clean assembleDebug
```

8. APK появится здесь:

```text
app\build\outputs\apk\debug\app-debug.apk
```

Для обеих конфигураций:

```powershell
gradle clean assembleDebug assembleRelease
```

Release APK будет неподписанным и находится в `app\build\outputs\apk\release\app-release-unsigned.apk`.

## Установка на Android

Перенесите `LumiTama-debug.apk` на телефон, откройте его и разрешите установку из выбранного файлового менеджера, если Android запросит это. Минимальная версия Android — 7.0 (API 24). Для установки debug APK не требуется root.

## Важно про Gemini

Игра работает офлайн без Gemini. Для облачного чата нужен собственный Gemini API key и интернет. В текущем прототипе ключ хранится в WebView localStorage, поэтому не встраивайте общий ключ в публичный APK и не публикуйте его в репозитории. Для публичного релиза нужен серверный прокси или отдельная защищённая реализация хранения ключа.
