using System;
using System.Diagnostics;
using System.IO;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;

namespace AccountManagerWebHost;

public partial class MainForm : Form
{
    private Process? _server;
    private string? _appRoot;
    private readonly string _url = "http://localhost:3000";
    private bool _logsVisible = true;

    public MainForm()
    {
        InitializeComponent();
        try
        {
            var iconPath = Path.Combine(AppContext.BaseDirectory, "app.ico");
            if (File.Exists(iconPath))
            {
                this.Icon = System.Drawing.Icon.ExtractAssociatedIcon(iconPath);
            }
        }
        catch { }

        this.KeyPreview = true;
        this.KeyDown += MainForm_KeyDown;
    }

    private async void MainForm_Load(object sender, EventArgs e)
    {
        _appRoot = ResolveReactRoot();
        if (string.IsNullOrEmpty(_appRoot))
        {
            AppendLog("ERROR: Could not locate the React app root with 'dist' folder.");
            return;
        }

        AppendLog($"React app root: {_appRoot}");
        AppendLog("Starting static server ...");
        StartServer(_appRoot);

        await EnsureWebViewAsync();
        webViewHost.Source = new Uri(_url);

        SetLogsVisible(true);
    }

    private void MainForm_KeyDown(object? sender, KeyEventArgs e)
    {
        if (e.KeyCode == Keys.F9)
        {
            SetLogsVisible(!_logsVisible);
            if (btnToggleLogs != null) btnToggleLogs.Checked = _logsVisible;
            e.Handled = true;
        }
    }

    private static string? ResolveReactRoot()
    {
        // Walk up the directory tree to find a folder containing 'dist'
        var dir = new DirectoryInfo(AppContext.BaseDirectory);
        for (int i = 0; i < 10 && dir != null; i++)
        {
            var dist = Path.Combine(dir.FullName, "dist");
            if (Directory.Exists(dist))
            {
                return dir.FullName;
            }
            dir = dir.Parent;
        }
        return null;
    }

    private void StartServer(string appRoot)
    {
        try
        {
            string? npx = ResolveNpx();
            if (npx is null)
            {
                AppendLog("ERROR: npx not found. Install Node.js or add npx to PATH.");
                return;
            }

            var psi = new ProcessStartInfo
            {
                FileName = npx,
                Arguments = "serve -s dist -l 3000",
                WorkingDirectory = appRoot,
                UseShellExecute = false,
                RedirectStandardOutput = true,
                RedirectStandardError = true,
                CreateNoWindow = true
            };

            _server = new Process { StartInfo = psi, EnableRaisingEvents = true };
            _server.OutputDataReceived += (_, e) => { if (e.Data is not null) AppendLog(e.Data); };
            _server.ErrorDataReceived += (_, e) => { if (e.Data is not null) AppendLog(e.Data); };
            _server.Exited += (_, _) => AppendLog("Server process exited.");
            _server.Start();
            _server.BeginOutputReadLine();
            _server.BeginErrorReadLine();
        }
        catch (Exception ex)
        {
            AppendLog("Failed to start server: " + ex.Message);
        }
    }

    private static string? ResolveNpx()
    {
        try
        {
            string path = Environment.ExpandEnvironmentVariables("%ProgramFiles%\\nodejs\\npx.cmd");
            if (File.Exists(path)) return path;
            path = Environment.ExpandEnvironmentVariables("%LocalAppData%\\Programs\\nodejs\\npx.cmd");
            if (File.Exists(path)) return path;
            path = Environment.ExpandEnvironmentVariables("%AppData%\\npm\\npx.cmd");
            if (File.Exists(path)) return path;
        }
        catch { }
        return null;
    }

    private async System.Threading.Tasks.Task EnsureWebViewAsync()
    {
        try
        {
            await webViewHost.EnsureCoreWebView2Async();
            webViewHost.CoreWebView2.Settings.AreDefaultContextMenusEnabled = true;
            webViewHost.CoreWebView2.Settings.AreDevToolsEnabled = true;
        }
        catch (WebView2RuntimeNotFoundException)
        {
            AppendLog("WebView2 runtime not found. Install Microsoft Edge WebView2 Runtime.");
        }
    }

    private void AppendLog(string line)
    {
        if (txtLogs.InvokeRequired)
        {
            txtLogs.BeginInvoke(new Action(() => AppendLog(line)));
            return;
        }
        txtLogs.AppendText(line + Environment.NewLine);
        txtLogs.SelectionStart = txtLogs.TextLength;
        txtLogs.ScrollToCaret();
    }

    private void SetLogsVisible(bool visible)
    {
        _logsVisible = visible;
        splitContainer1.Panel2Collapsed = !visible;
        if (visible && splitContainer1.SplitterDistance > this.ClientSize.Height - 200)
        {
            splitContainer1.SplitterDistance = Math.Max(300, this.ClientSize.Height - 200);
        }
    }

    private void btnToggleLogs_Click(object sender, EventArgs e)
    {
        SetLogsVisible(!_logsVisible);
        btnToggleLogs.Checked = _logsVisible;
    }

    private void MainForm_FormClosed(object sender, FormClosedEventArgs e)
    {
        try
        {
            if (_server is { HasExited: false })
            {
                _server.Kill(entireProcessTree: true);
            }
            _server?.Dispose();
        }
        catch { }
    }
}

