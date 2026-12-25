package il.nadavilr.hapoeljerusalem;

import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;

/**
 * Downloads one file and survives a bad connection: a dropped or stalled download goes on from the byte it reached
 * (Range + If-Range), and it gives up only after several tries in a row that brought nothing new.
 */
final class ApkDownload {

    interface Progress { void at(int percent); }

    /** An answer that another try will not change (404 and the like). */
    static final class Refused extends IOException { Refused(String m) { super(m); } }

    private static final int TRIES = 6;
    /* What the partial file on disk belongs to: another tap after a failure continues it */
    private static String partUrl, partTag;

    static long waitMs = 1500;

    private ApkDownload() { }

    static synchronized void get(String url, File out, boolean httpsOnly, Progress progress) throws Exception {
        File part = new File(out.getPath() + ".part");
        if (!url.equals(partUrl) || partTag == null) { part.delete(); partUrl = url; partTag = null; }
        int last = -1;
        for (int bad = 0; ; ) {
            long before = part.length();
            HttpURLConnection c = null;
            try {
                c = open(url, before, httpsOnly);
                int code = c.getResponseCode();
                if (code == 416) { part.delete(); partTag = null; throw new IOException("http 416"); }
                if (code != 200 && code != 206) {
                    if (code >= 400 && code < 500 && code != 408 && code != 429) throw new Refused("http " + code);
                    throw new IOException("http " + code);
                }
                boolean more = code == 206 && before > 0;
                long done = more ? before : 0, len = c.getContentLengthLong(), total = len > 0 ? done + len : -1;
                partTag = c.getHeaderField("ETag");
                if (partTag != null && partTag.startsWith("W/")) partTag = null;
                try (InputStream in = c.getInputStream(); OutputStream os = new FileOutputStream(part, more)) {
                    byte[] buf = new byte[65536];
                    for (int n; (n = in.read(buf)) > 0; ) {
                        os.write(buf, 0, n);
                        done += n;
                        int p = total > 0 ? (int) (done * 100 / total) : -1;
                        if (p > last) { last = p; progress.at(p); }
                    }
                }
                if (total > 0 && done < total) throw new IOException("incomplete " + done + "/" + total);
                partTag = null;
                out.delete();
                if (!part.renameTo(out)) throw new Refused("cannot save the file");
                return;
            } catch (Refused e) {
                throw e;
            } catch (IOException e) {
                if (partTag == null) part.delete();
                bad = part.length() > before ? 1 : bad + 1;
                if (bad >= TRIES) throw e;
                Thread.sleep(Math.min(8000, waitMs * bad));
            } finally {
                if (c != null) c.disconnect();
            }
        }
    }

    /* GitHub redirects to its file storage with a link that expires, so every try starts from the release's own link */
    private static HttpURLConnection open(String url, long from, boolean httpsOnly) throws IOException {
        String at = url;
        for (int hop = 0; hop < 6; hop++) {
            HttpURLConnection c = (HttpURLConnection) new URL(at).openConnection();
            c.setInstanceFollowRedirects(false);
            c.setConnectTimeout(20000);
            c.setReadTimeout(30000);
            c.setRequestProperty("Accept-Encoding", "identity");
            if (from > 0 && partTag != null) { c.setRequestProperty("Range", "bytes=" + from + "-"); c.setRequestProperty("If-Range", partTag); }
            int code = c.getResponseCode();
            if (code < 300 || code >= 400) return c;
            String loc = c.getHeaderField("Location");
            c.disconnect();
            if (loc == null || httpsOnly && !loc.startsWith("https://")) throw new Refused("bad redirect");
            at = loc;
        }
        throw new Refused("too many redirects");
    }
}
