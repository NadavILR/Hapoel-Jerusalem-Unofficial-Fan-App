package il.nadavilr.hapoeljerusalem;

import static org.junit.Assert.assertArrayEquals;
import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertFalse;
import static org.junit.Assert.assertTrue;
import static org.junit.Assert.fail;

import java.io.BufferedReader;
import java.io.File;
import java.io.IOException;
import java.io.InputStreamReader;
import java.io.OutputStream;
import java.net.InetAddress;
import java.net.ServerSocket;
import java.net.Socket;
import java.nio.file.Files;
import java.util.ArrayList;
import java.util.List;
import java.util.Random;
import org.junit.After;
import org.junit.Before;
import org.junit.Test;

/** The update download against a server that redirects like GitHub and drops the connection midway. */
public class ApkDownloadTest {
    private ServerSocket server;
    private final byte[] data = new byte[3_000_000];
    private final List<String> ranges = new ArrayList<>();
    private int cut, status = 200;
    private boolean noRange;
    private String url, base;
    private File out;

    @Before public void up() throws Exception {
        new Random(5).nextBytes(data);
        ApkDownload.waitMs = 5;
        server = new ServerSocket(0, 20, InetAddress.getByName("127.0.0.1"));
        base = "http://127.0.0.1:" + server.getLocalPort();
        url = base + "/release" + System.nanoTime();
        Thread t = new Thread(() -> { while (!server.isClosed()) try (Socket x = server.accept()) { answer(x); } catch (IOException ignored) { } });
        t.setDaemon(true); t.start();
        out = new File(Files.createTempDirectory("dl").toFile(), "a.apk");
    }
    @After public void down() throws Exception { server.close(); }

    private void answer(Socket x) throws IOException {
        BufferedReader in = new BufferedReader(new InputStreamReader(x.getInputStream()));
        String first = in.readLine(), r = null;
        for (String l; (l = in.readLine()) != null && !l.isEmpty(); ) if (l.toLowerCase().startsWith("range:")) r = l.substring(6).trim();
        if (first == null) return;
        OutputStream os = x.getOutputStream();
        if (first.contains("/release")) { os.write(("HTTP/1.1 302 Found\r\nLocation: " + base + "/file\r\nContent-Length: 0\r\nConnection: close\r\n\r\n").getBytes()); os.flush(); return; }
        ranges.add(String.valueOf(r));
        if (status != 200) { os.write(("HTTP/1.1 " + status + " X\r\nContent-Length: 0\r\nConnection: close\r\n\r\n").getBytes()); os.flush(); return; }
        int from = r != null && !noRange ? Integer.parseInt(r.replaceAll("\\D", "")) : 0, n = data.length - from;
        os.write(("HTTP/1.1 " + (from > 0 ? 206 : 200) + " OK\r\nETag: \"v1\"\r\nContent-Length: " + n + "\r\nConnection: close\r\n\r\n").getBytes());
        if (cut > 0) { cut--; n = Math.min(n, 700_000); }
        os.write(data, from, n);
        os.flush();
    }

    @Test public void resumesWhereItStopped() throws Exception {
        cut = 3;
        List<Integer> p = new ArrayList<>();
        ApkDownload.get(url, out, false, p::add);
        assertArrayEquals(data, Files.readAllBytes(out.toPath()));
        assertEquals("null", ranges.get(0));
        assertTrue(ranges.toString(), ranges.size() == 4 && ranges.get(1).startsWith("bytes="));
        assertEquals(100, (int) p.get(p.size() - 1));
        List<Integer> up = new ArrayList<>(p); up.sort(null);
        assertEquals("progress never goes back", up, p);
    }
    @Test public void startsOverWhenTheServerCannotResume() throws Exception {
        cut = 2; noRange = true;
        ApkDownload.get(url, out, false, p -> { });
        assertArrayEquals(data, Files.readAllBytes(out.toPath()));
    }
    @Test public void missingFileFailsAtOnce() throws Exception {
        status = 404;
        try { ApkDownload.get(url, out, false, p -> { }); fail(); } catch (ApkDownload.Refused e) { assertEquals("http 404", e.getMessage()); }
        assertEquals(1, ranges.size()); assertFalse(out.exists());
    }
    @Test public void givesUpAfterSixEmptyTries() throws Exception {
        status = 503;
        try { ApkDownload.get(url, out, false, p -> { }); fail(); } catch (IOException e) { assertEquals("http 503", e.getMessage()); }
        assertEquals(6, ranges.size());
    }
    @Test public void plainHttpRedirectIsRefused() throws Exception {
        try { ApkDownload.get(url, out, true, p -> { }); fail(); } catch (ApkDownload.Refused e) { assertEquals("bad redirect", e.getMessage()); }
    }
}
