package com.fpscounter

import android.os.Handler
import android.os.Looper
import android.view.Choreographer
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.modules.core.DeviceEventManagerModule
import kotlin.math.min
import kotlin.math.round

class RNPerfModule(reactContext: ReactApplicationContext) :
  NativeRNPerfSpec(reactContext), Choreographer.FrameCallback {

  private var isMonitoring = false
  private var frameCount = 0
  private var lastReportTime = 0L
  private val mainHandler = Handler(Looper.getMainLooper())
  
  companion object {
    const val NAME = NativeRNPerfSpec.NAME
    private const val REPORT_INTERVAL_MS = 500L
  }

  override fun startMonitoring() {
    if (isMonitoring) return
    
    isMonitoring = true
    frameCount = 0
    lastReportTime = System.nanoTime()
    
    mainHandler.post {
      Choreographer.getInstance().postFrameCallback(this)
    }
  }

  override fun stopMonitoring() {
    if (!isMonitoring) return
    
    isMonitoring = false
    
    mainHandler.post {
      Choreographer.getInstance().removeFrameCallback(this)
    }
  }

  override fun doFrame(frameTimeNanos: Long) {
    if (!isMonitoring) return
    
    frameCount++
    
    val currentTime = System.nanoTime()
    val elapsedMs = (currentTime - lastReportTime) / 1_000_000.0
    
    // Report every 500ms
    if (elapsedMs >= REPORT_INTERVAL_MS) {
      val elapsedSeconds = elapsedMs / 1000.0
      var uiFps = frameCount / elapsedSeconds
      
      // Round to 1 decimal place
      uiFps = round(uiFps * 10.0) / 10.0
      
      // Cap at 60
      uiFps = min(uiFps, 60.0)
      
      sendFpsUpdate(uiFps)
      
      frameCount = 0
      lastReportTime = currentTime
    }
    
    // Continue monitoring
    Choreographer.getInstance().postFrameCallback(this)
  }

  private fun sendFpsUpdate(uiFps: Double) {
    val params = Arguments.createMap().apply {
      putDouble("uiFps", uiFps)
    }
    
    reactApplicationContext
      .getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter::class.java)
      .emit("onFPSUpdate", params)
  }

  override fun addListener(eventType: String) {
    // Required by spec, no-op
  }

  override fun removeListeners(count: Double) {
    // Required by spec, no-op
  }
}
