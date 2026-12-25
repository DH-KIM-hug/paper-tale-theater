package com.papertale.theater;

import static android.content.pm.ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE;
import static android.content.pm.ActivityInfo.SCREEN_ORIENTATION_UNSPECIFIED;
import static org.junit.Assert.assertEquals;

import org.junit.Test;

public class OrientationTest {
    @Test
    public void phoneSupportsBothLandscapeDirections() {
        assertEquals(SCREEN_ORIENTATION_SENSOR_LANDSCAPE, MainActivity.orientationForWidth(360));
        assertEquals(SCREEN_ORIENTATION_SENSOR_LANDSCAPE, MainActivity.orientationForWidth(599));
    }

    @Test
    public void tabletAndUnknownWidthKeepSystemOrientation() {
        assertEquals(SCREEN_ORIENTATION_UNSPECIFIED, MainActivity.orientationForWidth(600));
        assertEquals(SCREEN_ORIENTATION_UNSPECIFIED, MainActivity.orientationForWidth(820));
        assertEquals(SCREEN_ORIENTATION_UNSPECIFIED, MainActivity.orientationForWidth(0));
    }
}
