package com.papertale.theater;

import android.content.pm.ActivityInfo;
import android.content.res.Configuration;
import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        // 책장이 처음 그려지기 전에 방향을 정한다.
        applyOrientation(getResources().getConfiguration());
        // 결제 플러그인(JS 이름 "Store")은 super.onCreate 전에 등록해야 한다
        registerPlugin(StorePlugin.class);
        super.onCreate(savedInstanceState);
    }

    @Override
    public void onConfigurationChanged(Configuration newConfig) {
        super.onConfigurationChanged(newConfig);
        // 폴더블을 접거나 펴면 액티비티를 다시 만들지 않고 화면 크기가 바뀐다.
        applyOrientation(newConfig);
    }

    private void applyOrientation(Configuration config) {
        int orientation = orientationForWidth(config.smallestScreenWidthDp);
        if (getRequestedOrientation() != orientation) {
            setRequestedOrientation(orientation);
        }
    }

    static int orientationForWidth(int smallestWidthDp) {
        return smallestWidthDp > 0 && smallestWidthDp < 600
            ? ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE
            : ActivityInfo.SCREEN_ORIENTATION_UNSPECIFIED;
    }
}
