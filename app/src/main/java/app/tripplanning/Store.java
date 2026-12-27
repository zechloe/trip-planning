package app.tripplanning;

import android.content.Context;
import android.util.AtomicFile;

import java.io.File;
import java.io.FileOutputStream;
import java.nio.charset.StandardCharsets;

/** The app's lists, kept in files that are swapped in whole so a crash can't leave half of one. */
final class Store {
    private static AtomicFile file(Context c, String name) {
        // locked file entries stay out of Android's cloud backup
        File dir = name.equals("locked") ? c.getNoBackupFilesDir() : c.getFilesDir();
        return new AtomicFile(new File(dir, name + ".json"));
    }

    static synchronized String read(Context c, String name) {
        try {
            return new String(file(c, name).readFully(), StandardCharsets.UTF_8);
        } catch (Exception e) {
            return "";
        }
    }

    static synchronized void write(Context c, String name, String text) {
        AtomicFile f = file(c, name);
        FileOutputStream o = null;
        try {
            o = f.startWrite();
            o.write(text.getBytes(StandardCharsets.UTF_8));
            f.finishWrite(o);
        } catch (Exception e) {
            if (o != null) f.failWrite(o);
        }
    }
}
