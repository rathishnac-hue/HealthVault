package com.example

import android.annotation.SuppressLint
import android.content.Context
import android.graphics.Color as AndroidColor
import android.net.Uri
import android.os.Bundle
import android.print.PrintAttributes
import android.print.PrintManager
import android.webkit.JavascriptInterface
import android.webkit.WebResourceRequest
import android.webkit.WebView
import android.webkit.WebViewClient
import android.webkit.WebChromeClient
import android.webkit.ValueCallback
import androidx.activity.result.ActivityResultLauncher
import androidx.activity.result.contract.ActivityResultContracts
import androidx.activity.ComponentActivity
import androidx.activity.compose.BackHandler
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawing
import androidx.compose.material3.Scaffold
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.viewinterop.AndroidView
import com.example.ui.theme.HealthVaultTheme

class MainActivity : ComponentActivity() {
  private var documentFileCallback: ValueCallback<Array<Uri>>? = null
  private lateinit var documentPicker: ActivityResultLauncher<Array<String>>

  override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(savedInstanceState)
    documentPicker = registerForActivityResult(ActivityResultContracts.OpenDocument()) { uri ->
      documentFileCallback?.onReceiveValue(uri?.let { arrayOf(it) })
      documentFileCallback = null
    }

    enableEdgeToEdge()
    setContent {
      HealthVaultTheme {
        Scaffold(
          modifier = Modifier.fillMaxSize(),
          contentWindowInsets = WindowInsets.safeDrawing,
        ) { innerPadding ->
          HealthVaultWebScreen(
            modifier = Modifier
              .fillMaxSize()
              .padding(innerPadding),
            onChooseDocument = { callback ->
              documentFileCallback?.onReceiveValue(null)
              documentFileCallback = callback
              try {
                documentPicker.launch(arrayOf("application/pdf", "image/jpeg", "image/png"))
                true
              } catch (_: Exception) {
                documentFileCallback?.onReceiveValue(null)
                documentFileCallback = null
                false
              }
            },
          )
        }
      }
    }
  }
}

private class AndroidPrintBridge(
  private val context: Context,
  private val webViewProvider: () -> WebView?,
) {
  @JavascriptInterface
  fun printPage() {
    val webView = webViewProvider() ?: return
    webView.post {
      val printManager = context.getSystemService(Context.PRINT_SERVICE) as? PrintManager ?: return@post
      val adapter = webView.createPrintDocumentAdapter("HealthVault-Summary")
      printManager.print(
        "HealthVault Summary",
        adapter,
        PrintAttributes.Builder().build(),
      )
    }
  }
}

@SuppressLint("SetJavaScriptEnabled")
@Composable
fun HealthVaultWebScreen(
  modifier: Modifier = Modifier,
  onChooseDocument: (ValueCallback<Array<Uri>>) -> Boolean,
) {
  var webViewRef by remember { mutableStateOf<WebView?>(null) }

  BackHandler {
    val webView = webViewRef
    if (webView != null) {
      webView.evaluateJavascript(
        """
        (function() {
          var modal = document.getElementById('documentModal');
          if (modal && !modal.classList.contains('hidden')) {
            modal.classList.add('hidden');
            return 'handled';
          }
          var editModal = document.getElementById('medicationEditModal');
          if (editModal && !editModal.classList.contains('hidden')) {
            editModal.classList.add('hidden');
            return 'handled';
          }
          var dash = document.getElementById('section-dashboard');
          if (dash && !dash.classList.contains('active') && typeof navigateToSection === 'function') {
            navigateToSection('dashboard');
            return 'handled';
          }
          return 'exit';
        })();
        """.trimIndent()
      ) { result ->
        if (result == "\"exit\"") {
          (webView.context as? ComponentActivity)?.finish()
        }
      }
    }
  }

  AndroidView(
    modifier = modifier.testTag("healthvault_webview"),
    factory = { context ->
      WebView(context).apply {
        setBackgroundColor(AndroidColor.parseColor("#F4F7F7"))
        settings.javaScriptEnabled = true
        settings.domStorageEnabled = true
        settings.useWideViewPort = true
        settings.loadWithOverviewMode = true
        settings.builtInZoomControls = false
        settings.displayZoomControls = false

        addJavascriptInterface(
          AndroidPrintBridge(context) { webViewRef },
          "AndroidPrint",
        )

        webViewClient = object : WebViewClient() {
          override fun shouldOverrideUrlLoading(
            view: WebView?,
            request: WebResourceRequest?,
          ): Boolean {
            val url = request?.url?.toString().orEmpty()
            val isAppAsset = url.startsWith("file:///android_asset/")
            val isHealthVaultDocument = url.startsWith(
              "https://vkfasiwozlndfhcsnfhq.supabase.co/storage/v1/object/sign/healthvault-documents/"
            )
            return !isAppAsset && !isHealthVaultDocument
          }
        }

        webChromeClient = object : WebChromeClient() {
          override fun onShowFileChooser(
            webView: WebView?,
            filePathCallback: ValueCallback<Array<Uri>>?,
            fileChooserParams: FileChooserParams?,
          ): Boolean {
            return filePathCallback?.let(onChooseDocument) ?: false
          }
        }

        loadUrl("file:///android_asset/healthvault/index.html")
        webViewRef = this
      }
    },
    update = { webView ->
      webViewRef = webView
    },
  )
}
