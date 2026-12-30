-keepclassmembers class com.mekiko.app.** { @android.webkit.JavascriptInterface <methods>; }
# WorkManager (comes with the ads library) makes these by reflection. Without their constructors the release app stops at start.
-keep class * extends androidx.room.RoomDatabase { <init>(); }
-keep class * extends androidx.work.InputMerger { <init>(); }
-keep class * extends androidx.work.ListenableWorker { <init>(android.content.Context, androidx.work.WorkerParameters); }
