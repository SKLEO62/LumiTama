package app.lumitama.cyber

import android.app.Activity
import android.app.DownloadManager
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Bundle
import android.os.Environment
import android.os.Handler
import android.os.Looper
import android.view.View
import android.view.WindowManager
import android.webkit.JavascriptInterface
import android.webkit.WebChromeClient
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.provider.OpenableColumns
import androidx.webkit.WebViewAssetLoader
import androidx.webkit.WebViewAssetLoader.AssetsPathHandler
import dev.ffmpegkit.llama.Llama
import dev.ffmpegkit.llama.LlamaConfig
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import org.json.JSONObject
import java.io.File

class MainActivity : Activity() {
    private lateinit var webView: WebView
    private val scope = CoroutineScope(SupervisorJob() + Dispatchers.Main)
    private val mainHandler = Handler(Looper.getMainLooper())
    private val modelDir by lazy { File(getExternalFilesDir(null) ?: filesDir, "models").apply { mkdirs() } }
    private var selectedModel: File? = null
    private var modelBusy = false

    @Suppress("DEPRECATION")
    private fun setImmersiveMode() {
        window.decorView.systemUiVisibility = (
            View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY or View.SYSTEM_UI_FLAG_FULLSCREEN or
            View.SYSTEM_UI_FLAG_HIDE_NAVIGATION or View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN or
            View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION or View.SYSTEM_UI_FLAG_LAYOUT_STABLE
        )
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        window.setBackgroundDrawableResource(android.R.color.black)
        window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
        selectedModel = modelDir.listFiles()?.firstOrNull { it.extension.equals("gguf", true) }

        webView = WebView(this)
        webView.setBackgroundColor(android.graphics.Color.rgb(9, 6, 23))
        val assetLoader = WebViewAssetLoader.Builder()
            .addPathHandler("/assets/", AssetsPathHandler(this))
            .build()
        webView.webViewClient = object : WebViewClient() {
            override fun shouldInterceptRequest(view: WebView, request: android.webkit.WebResourceRequest) =
                assetLoader.shouldInterceptRequest(request.url)
        }
        webView.webChromeClient = WebChromeClient()
        webView.settings.apply {
            javaScriptEnabled = true
            domStorageEnabled = true
            databaseEnabled = true
            cacheMode = WebSettings.LOAD_DEFAULT
            allowFileAccess = false
            allowContentAccess = false
            mixedContentMode = WebSettings.MIXED_CONTENT_NEVER_ALLOW
            setSupportZoom(false)
            builtInZoomControls = false
            displayZoomControls = false
            mediaPlaybackRequiresUserGesture = true
        }
        webView.addJavascriptInterface(LumiNativeBridge(), "LumiNative")
        setContentView(webView)
        setImmersiveMode()
        webView.loadUrl("https://appassets.androidplatform.net/assets/index.html")
    }

    inner class LumiNativeBridge {
        @JavascriptInterface
        fun hasLocalModel(): String = if (selectedModel?.exists() == true) "true" else "false"

        @JavascriptInterface
        fun chooseModel() {
            runOnUiThread {
                val intent = Intent(Intent.ACTION_OPEN_DOCUMENT).apply {
                    addCategory(Intent.CATEGORY_OPENABLE)
                    type = "*/*"
                    putExtra(Intent.EXTRA_MIME_TYPES, arrayOf("application/octet-stream", "application/x-gguf"))
                }
                startActivityForResult(intent, REQUEST_MODEL)
            }
        }

        @JavascriptInterface
        fun downloadRecommendedModel() {
            try {
                val request = DownloadManager.Request(Uri.parse(MODEL_URL))
                    .setTitle("Qwen2.5 0.5B для LumiTama")
                    .setDescription("GGUF-модель около 491 МБ. Рекомендуется Wi-Fi.")
                    .setMimeType("application/octet-stream")
                    .setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED)
                    .setAllowedOverMetered(true)
                    .setAllowedOverRoaming(false)
                    .setDestinationInExternalPublicDir(Environment.DIRECTORY_DOWNLOADS, MODEL_FILE_NAME)
                (getSystemService(Context.DOWNLOAD_SERVICE) as DownloadManager).enqueue(request)
                callbackModel(true, "Загрузка началась. После завершения нажми «Выбрать GGUF» и выбери файл в папке Downloads.")
            } catch (e: Exception) {
                callbackModel(false, "Не удалось начать загрузку: ${e.message ?: "ошибка"}")
            }
        }

        @JavascriptInterface
        fun loadLocalModel() {
            val file = selectedModel
            if (file == null || !file.exists()) {
                callbackModel(false, "Сначала выбери файл GGUF из Downloads или другого расположения")
                return
            }
            if (modelBusy) return
            modelBusy = true
            scope.launch {
                try {
                    withContext(Dispatchers.IO) {
                        val handle = Llama.loadModel(
                            modelPath = file.absolutePath,
                            config = LlamaConfig(contextSize = 1024, threads = 3)
                        )
                        Llama.releaseModel(handle)
                    }
                    callbackModel(true, "Модель проверена и готова к локальному чату")
                } catch (e: Exception) {
                    callbackModel(false, "Ошибка загрузки модели: ${e.message ?: "неизвестная ошибка"}")
                } finally {
                    modelBusy = false
                }
            }
        }

        @JavascriptInterface
        fun chatLocal(message: String) {
            val file = selectedModel
            if (file == null || !file.exists()) {
                callbackReply("Сначала выбери GGUF-модель в настройках ИИ 💜")
                return
            }
            if (modelBusy) {
                callbackReply("Я ещё думаю над предыдущим сообщением. Секундочку! ✨")
                return
            }
            modelBusy = true
            scope.launch {
                try {
                    val answer = withContext(Dispatchers.IO) {
                        val handle = Llama.loadModel(
                            modelPath = file.absolutePath,
                            config = LlamaConfig(contextSize = 1024, threads = 3)
                        )
                        try {
                            Llama.complete(
                                handle,
                                prompt = message.take(900),
                                systemPrompt = "Ты Люми, добрая, любопытная белая аниме-лиса с сиреневыми ушами, фиолетовыми глазами и неоновыми наушниками. Общайся по-русски, коротко и естественно, помни, что ты виртуальный питомец пользователя. Не утверждай, что можешь выполнять действия вне игры.",
                                maxTokens = 120
                            ).text
                        } finally {
                            Llama.releaseModel(handle)
                        }
                    }
                    callbackReply(answer.ifBlank { "Мяу… я задумалась. Попробуй спросить ещё раз 💜" })
                } catch (e: Exception) {
                    callbackReply("Не получилось запустить локальную модель: ${e.message ?: "ошибка"}")
                } finally {
                    modelBusy = false
                }
            }
        }
    }

    private fun callbackModel(ok: Boolean, message: String) {
        val js = "window.onNativeModelReady && window.onNativeModelReady($ok, ${JSONObject.quote(message)});"
        mainHandler.post { if (::webView.isInitialized) webView.evaluateJavascript(js, null) }
    }

    private fun callbackReply(message: String) {
        val js = "window.appendLumiReply && window.appendLumiReply(${JSONObject.quote(message)});"
        mainHandler.post { if (::webView.isInitialized) webView.evaluateJavascript(js, null) }
    }

    @Deprecated("Deprecated in Android")
    override fun onActivityResult(requestCode: Int, resultCode: Int, data: Intent?) {
        super.onActivityResult(requestCode, resultCode, data)
        if (requestCode != REQUEST_MODEL || resultCode != RESULT_OK) return
        val uri = data?.data ?: return
        scope.launch {
            try {
                val dest = withContext(Dispatchers.IO) {
                    val name = queryDisplayName(uri).ifBlank { "lumi-model.gguf" }
                    if (!name.endsWith(".gguf", true)) throw IllegalArgumentException("Нужен файл формата .gguf")
                    val out = File(modelDir, name.replace(Regex("[^a-zA-Z0-9._-]"), "_"))
                    contentResolver.openInputStream(uri).use { input ->
                        requireNotNull(input) { "Не удалось открыть файл модели" }
                        out.outputStream().use { output -> input.copyTo(output) }
                    }
                    out
                }
                selectedModel = dest
                callbackModel(true, "Модель импортирована: ${dest.name}. Нажми «Подключить модель».")
            } catch (e: Exception) {
                callbackModel(false, e.message ?: "Не удалось импортировать модель")
            }
        }
    }

    private fun queryDisplayName(uri: Uri): String {
        contentResolver.query(uri, arrayOf(OpenableColumns.DISPLAY_NAME), null, null, null)?.use { cursor ->
            if (cursor.moveToFirst()) return cursor.getString(0) ?: "lumi-model.gguf"
        }
        return "lumi-model.gguf"
    }

    @Suppress("DEPRECATION")
    override fun onWindowFocusChanged(hasFocus: Boolean) {
        super.onWindowFocusChanged(hasFocus)
        if (hasFocus) setImmersiveMode()
    }

    @Deprecated("Deprecated in Android")
    override fun onBackPressed() {
        webView.evaluateJavascript("document.querySelector('[data-tab=home]')?.click();", null)
    }

    override fun onDestroy() {
        scope.coroutineContext[kotlinx.coroutines.Job]?.cancel()
        if (::webView.isInitialized) webView.destroy()
        super.onDestroy()
    }

    companion object {
        private const val REQUEST_MODEL = 7104
        private const val MODEL_FILE_NAME = "qwen2.5-0.5b-instruct-q4_k_m.gguf"
        private const val MODEL_URL = "https://huggingface.co/Qwen/Qwen2.5-0.5B-Instruct-GGUF/resolve/main/qwen2.5-0.5b-instruct-q4_k_m.gguf"
    }
}
