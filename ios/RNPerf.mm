#import "RNPerf.h"
#import <QuartzCore/QuartzCore.h>

@implementation RNPerf

RCT_EXPORT_MODULE()

- (instancetype)init {
  self = [super init];
  if (self) {
    _isMonitoring = NO;
    _frameCount = 0;
    _lastTimestamp = 0;
    _lastReportTime = 0;
  }
  return self;
}

- (NSArray<NSString *> *)supportedEvents {
  return @[ @"onFPSUpdate" ];
}

- (void)startMonitoring {
  if (_isMonitoring) {
    return;
  }

  _isMonitoring = YES;
  _frameCount = 0;
  _lastTimestamp = 0;
  _lastReportTime = CACurrentMediaTime();

  dispatch_async(dispatch_get_main_queue(), ^{
    self.displayLink =
        [CADisplayLink displayLinkWithTarget:self selector:@selector(onFrame:)];
    [self.displayLink addToRunLoop:[NSRunLoop mainRunLoop]
                           forMode:NSRunLoopCommonModes];
  });
}

- (void)stopMonitoring {
  if (!_isMonitoring) {
    return;
  }

  _isMonitoring = NO;

  dispatch_async(dispatch_get_main_queue(), ^{
    [self.displayLink invalidate];
    self.displayLink = nil;
  });
}

- (void)onFrame:(CADisplayLink *)displayLink {
  CFTimeInterval currentTime = CACurrentMediaTime();

  _frameCount++;

  // Report every 500ms
  CFTimeInterval elapsed = currentTime - _lastReportTime;
  if (elapsed >= 0.5) {
    double uiFps = (double)_frameCount / elapsed;

    // Round to 1 decimal place
    uiFps = round(uiFps * 10.0) / 10.0;

    // Cap at 60 (or display refresh rate)
    if (uiFps > 60.0) {
      uiFps = 60.0;
    }

    [self sendEventWithName:@"onFPSUpdate" body:@{@"uiFps" : @(uiFps)}];

    _frameCount = 0;
    _lastReportTime = currentTime;
  }
}

// Required for RCTEventEmitter
- (void)addListener:(NSString *)eventName {
  // No-op, required by spec
}

- (void)removeListeners:(double)count {
  // No-op, required by spec
}

+ (BOOL)requiresMainQueueSetup {
  return NO;
}

- (std::shared_ptr<facebook::react::TurboModule>)getTurboModule:
    (const facebook::react::ObjCTurboModule::InitParams &)params {
  return std::make_shared<facebook::react::NativeRNPerfSpecJSI>(params);
}

@end
