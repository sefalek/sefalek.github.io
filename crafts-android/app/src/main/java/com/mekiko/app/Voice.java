package com.mekiko.app;

import android.content.Context;
import android.content.Intent;
import android.icu.util.ULocale;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.speech.ModelDownloadListener;
import android.speech.RecognitionListener;
import android.speech.RecognitionSupport;
import android.speech.RecognitionSupportCallback;
import android.speech.RecognizerIntent;
import android.speech.SpeechRecognizer;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;

import org.json.JSONArray;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

/** Reads a step aloud with the phone's own voice, and listens for "next" / "back" / "again". Listening works only where the phone recognises speech by itself, so no sound is sent anywhere. */
class Voice implements RecognitionListener {
    private final MainActivity app;
    private final Handler main = new Handler(Looper.getMainLooper());
    private TextToSpeech tts;
    private SpeechRecognizer ear;
    private boolean ready, listening, talking, fetching, fetched;
    private int failed;
    private String text, lang, earLang;

    Voice(MainActivity app) { this.app = app; }

    static boolean canHear(Context c) { return Build.VERSION.SDK_INT >= 31 && SpeechRecognizer.isOnDeviceRecognitionAvailable(c); }

    /** An empty text only stops the voice. Main thread. */
    void speak(String s, String tag) {
        text = s;
        lang = tag;
        if (s.isEmpty()) { if (tts != null) tts.stop(); quiet(); return; }
        if (tts != null) { if (ready) say(); return; }
        tts = new TextToSpeech(app, st -> main.post(() -> {
            if (tts == null) return;
            if (st != TextToSpeech.SUCCESS) { tts.shutdown(); tts = null; app.js("CRAFTS.noVoice()"); return; }
            ready = true;
            tts.setOnUtteranceProgressListener(new UtteranceProgressListener() {
                @Override public void onStart(String id) { }
                @Override public void onDone(String id) { main.post(Voice.this::quiet); }
                @SuppressWarnings("deprecation") @Override public void onError(String id) { main.post(Voice.this::quiet); }
            });
            if (!text.isEmpty()) say();
        }));
    }
    private void say() {
        if (tts.setLanguage(Locale.forLanguageTag(lang)) < TextToSpeech.LANG_AVAILABLE) { app.js("CRAFTS.noVoice()"); return; }
        talking = true;
        if (ear != null) ear.cancel(); // it must not hear the phone's own voice
        if (tts.speak(text, TextToSpeech.QUEUE_FLUSH, null, "step") != TextToSpeech.SUCCESS) quiet();
    }
    private void quiet() { talking = false; if (listening) hear(); }

    void listen(String tag) {
        if (!canHear(app)) { app.js("CRAFTS.noEar()"); return; }
        listening = true;
        failed = 0;
        fetched = fetching = false;
        earLang = ULocale.addLikelySubtags(ULocale.forLanguageTag(tag)).getLanguage() + "-" + ULocale.addLikelySubtags(ULocale.forLanguageTag(tag)).getCountry(); // a bare "tr" is refused, "tr-TR" is not
        if (Build.VERSION.SDK_INT >= 33) check(); else hear();
    }
    private Intent ask() { return new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH).putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM).putExtra(RecognizerIntent.EXTRA_LANGUAGE, earLang).putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 5); }
    private void open() { if (Build.VERSION.SDK_INT >= 31 && ear == null) { ear = SpeechRecognizer.createOnDeviceSpeechRecognizer(app); ear.setRecognitionListener(this); } }
    /** Uses the exact name the phone has for the language, and fetches the speech pack when it is missing. */
    private void check() {
        if (Build.VERSION.SDK_INT < 33) return;
        open();
        SpeechRecognizer mine = ear;
        ear.checkRecognitionSupport(ask(), app.getMainExecutor(), new RecognitionSupportCallback() {
            @Override public void onSupportResult(RecognitionSupport r) {
                if (ear != mine || !listening) return;
                String have = pick(r.getInstalledOnDeviceLanguages()), can = pick(r.getSupportedOnDeviceLanguages()), soon = pick(r.getPendingOnDeviceLanguages());
                if (have != null) { earLang = have; hear(); } else if (can != null || soon != null) { earLang = can != null ? can : soon; fetch(); } else hear();
            }
            @Override public void onError(int e) { if (ear == mine) hear(); }
        });
    }
    private String pick(List<String> l) {
        String best = null, want = earLang.substring(0, earLang.indexOf('-'));
        for (String s : l) {
            if (s.equalsIgnoreCase(earLang)) return s;
            String have = Locale.forLanguageTag(s.replace('_', '-')).getLanguage();
            if (best == null && (have.equals(want) || want.equals("zh") && have.equals("cmn"))) best = s;
        }
        return best;
    }
    private void fetch() {
        if (Build.VERSION.SDK_INT < 33) return;
        fetched = fetching = true;
        SpeechRecognizer mine = ear;
        app.js("CRAFTS.earGet(true)");
        if (Build.VERSION.SDK_INT < 34) { ear.triggerModelDownload(ask()); later(); return; }
        ear.triggerModelDownload(ask(), app.getMainExecutor(), new ModelDownloadListener() {
            @Override public void onProgress(int percent) { }
            @Override public void onSuccess() { if (ear != mine || !listening) return; fetching = false; app.js("CRAFTS.earReady()"); hear(); }
            @Override public void onScheduled() { if (ear == mine) later(); }
            @Override public void onError(int e) { if (ear == mine && listening) fail(e); }
        });
    }
    /** The phone goes on with the download by itself; the button has to be pressed again afterwards. */
    private void later() { listening = fetching = false; app.js("CRAFTS.earGet(false)"); }
    private void fail(int e) { hush(); app.js("CRAFTS.noEar(" + e + ")"); }
    private void hear() {
        if (Build.VERSION.SDK_INT < 31 || !listening || talking || fetching) return;
        open();
        ear.startListening(ask());
    }
    void hush() { listening = fetching = false; main.removeCallbacksAndMessages(null); if (ear != null) { ear.destroy(); ear = null; } }
    /** The app goes to the background: nothing speaks or listens there. */
    void rest() { if (tts != null) tts.stop(); talking = false; if (fetching) later(); if (listening) { hush(); app.js("CRAFTS.earOff()"); } }
    void close() { hush(); if (tts != null) { tts.shutdown(); tts = null; } }

    @Override public void onResults(Bundle b) {
        failed = 0;
        ArrayList<String> l = b.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION);
        if (l != null && listening) app.js("CRAFTS.heard(" + new JSONArray(l) + ")");
        main.postDelayed(this::hear, 400);
    }
    @Override public void onError(int e) {
        if (!listening) return;
        if (e == SpeechRecognizer.ERROR_NO_MATCH || e == SpeechRecognizer.ERROR_SPEECH_TIMEOUT) { main.postDelayed(this::hear, 300); return; }
        if (e == SpeechRecognizer.ERROR_LANGUAGE_UNAVAILABLE && !fetched && Build.VERSION.SDK_INT >= 33) { fetch(); return; }
        if (++failed < 4 && e != SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS && e != SpeechRecognizer.ERROR_LANGUAGE_NOT_SUPPORTED && e != SpeechRecognizer.ERROR_LANGUAGE_UNAVAILABLE) { main.postDelayed(this::hear, 900); return; }
        fail(e);
    }
    @Override public void onReadyForSpeech(Bundle b) { }
    @Override public void onBeginningOfSpeech() { }
    @Override public void onRmsChanged(float v) { }
    @Override public void onBufferReceived(byte[] b) { }
    @Override public void onEndOfSpeech() { }
    @Override public void onPartialResults(Bundle b) { }
    @Override public void onEvent(int t, Bundle b) { }
}
