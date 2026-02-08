#import <RNPerfSpec/RNPerfSpec.h>
#import <React/RCTEventEmitter.h>

@interface RNPerf : RCTEventEmitter <NativeRNPerfSpec>

@property(nonatomic, strong) CADisplayLink *displayLink;
@property(nonatomic, assign) CFTimeInterval lastTimestamp;
@property(nonatomic, assign) NSInteger frameCount;
@property(nonatomic, assign) CFTimeInterval lastReportTime;
@property(nonatomic, assign) BOOL isMonitoring;

@end
