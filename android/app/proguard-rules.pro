# THARI — قواعد R8 / ProGuard لإصدار الإنتاج
# التطبيق يعتمد على Capacitor (جسر WebView يستخدم الانعكاس Reflection لتحميل الإضافات)
# لذلك يجب الحفاظ على فئات الجسر والإضافات كاملة عند تفعيل minifyEnabled

# --- جسر Capacitor الأساسي (يُحمَّل عبر الانعكاس) ---
-keep class com.getcapacitor.** { *; }

# --- جميع إضافات Capacitor المسجلة بوسم @CapacitorPlugin ---
-keep @com.getcapacitor.annotation.CapacitorPlugin class * { *; }
-keep public class * extends com.getcapacitor.Plugin { *; }

# --- إضافة القياسات الحيوية (Biometric Auth) ---
-keep class com.aparajita.** { *; }

# --- الاحتفاظ بأرقام الأسطر لتتبع الأعطال في التقارير ---
-keepattributes SourceFile,LineNumberTable
-renamesourcefileattribute SourceFile

# --- WebView JavaScript Bridge ---
-keepclassmembers class * {
    @android.webkit.JavascriptInterface <methods>;
}

# --- استبعاد تحذيرات المكتبات التي لا تمتلك مصادر ---
-dontwarn com.getcapacitor.**
