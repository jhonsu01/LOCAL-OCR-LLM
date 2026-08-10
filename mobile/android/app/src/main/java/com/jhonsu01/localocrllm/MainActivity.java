package com.jhonsu01.localocrllm;

import android.os.Bundle;
import android.view.View;

import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowInsetsCompat;

import com.getcapacitor.BridgeActivity;

/**
 * Actividad principal.
 *
 * Desde Android 15 (API 35) las apps se dibujan de borde a borde de forma
 * obligatoria: el WebView ocupa toda la pantalla, incluida la zona del notch y
 * la de la barra de navegacion. El CSS `env(safe-area-inset-*)` no resulta
 * fiable en el WebView de Android, asi que los margenes se aplican aqui:
 * se leen los insets reales del sistema y se trasladan como padding de la
 * vista raiz.
 *
 * Se contemplan tanto las barras de sistema como el recorte de pantalla
 * (notch / camara perforada), quedandose con el valor mayor de cada lado.
 */
public class MainActivity extends BridgeActivity {

    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        final View root = findViewById(android.R.id.content);
        ViewCompat.setOnApplyWindowInsetsListener(root, (view, windowInsets) -> {
            Insets bars = windowInsets.getInsets(
                    WindowInsetsCompat.Type.systemBars()
                            | WindowInsetsCompat.Type.displayCutout()
                            | WindowInsetsCompat.Type.ime());

            view.setPadding(bars.left, bars.top, bars.right, bars.bottom);
            return WindowInsetsCompat.CONSUMED;
        });
    }
}
