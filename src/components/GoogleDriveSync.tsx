import { useState, useEffect } from "react";
import { 
  Cloud, FolderOpen, Save, RefreshCw, Trash2, LogOut, 
  Lock, AlertCircle, CheckCircle, Eye, Download, Search, X, Calendar, User, Sparkles 
} from "lucide-react";
import { type User as FirebaseUser } from "firebase/auth";
import { 
  initAuth, googleSignIn, logout, getAccessToken 
} from "../lib/firebase.js";
import { 
  getOrCreateAppFolder, saveBlueprintToDrive, listBlueprintsFromDrive, 
  downloadDriveFile, deleteDriveFile, generateMarkdownReport, type DriveFile 
} from "../lib/drive.js";
import { type NumerologyAnalysis } from "../types.js";
import { motion, AnimatePresence } from "motion/react";

interface GoogleDriveSyncProps {
  currentAnalysis: NumerologyAnalysis | null;
  onLoadPreset?: (name: string, date: string) => void;
}

export function GoogleDriveSync({ currentAnalysis, onLoadPreset }: GoogleDriveSyncProps) {
  // Auth state
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [needsAuth, setNeedsAuth] = useState(true);
  const [authLoading, setAuthLoading] = useState(true);

  // Folder & file state
  const [appFolderId, setAppFolderId] = useState<string | null>(null);
  const [files, setFiles] = useState<DriveFile[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  
  // Interaction/state loading flags
  const [isSyncingFolder, setIsSyncingFolder] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [deletingFileId, setDeletingFileId] = useState<string | null>(null);

  // Overwrite state
  const [customFileName, setCustomFileName] = useState("");
  const [saveSuccess, setSaveSuccess] = useState<string | null>(null); // holds saved file ID
  const [errorStatus, setErrorStatus] = useState<string | null>(null);

  // Viewer state
  const [viewingFile, setViewingFile] = useState<DriveFile | null>(null);
  const [viewingContent, setViewingContent] = useState<string | null>(null);
  const [isDownloadingContent, setIsDownloadingContent] = useState(false);

  // Overwrite Confirmation dialog state
  const [showOverwriteConfirm, setShowOverwriteConfirm] = useState<{
    fileName: string;
    existingId: string;
    content: string;
  } | null>(null);

  // Set default filename when current analysis changes
  useEffect(() => {
    if (currentAnalysis) {
      const sanitizedName = currentAnalysis.name.value
        .trim()
        .replace(/[^a-zA-Z0-9\s-_]/g, "")
        .replace(/\s+/g, "_");
      setCustomFileName(`${sanitizedName}_Cosmic_Blueprint`);
    } else {
      setCustomFileName("Unnamed_Entity_Cosmic_Blueprint");
    }
  }, [currentAnalysis]);

  // Handle Auth initialization
  useEffect(() => {
    const unsubscribe = initAuth(
      (currentUser, cachedToken) => {
        setUser(currentUser);
        setToken(cachedToken);
        setNeedsAuth(false);
        setAuthLoading(false);
        fetchFolderAndFiles(cachedToken);
      },
      () => {
        setUser(null);
        setToken(null);
        setNeedsAuth(true);
        setAuthLoading(false);
      }
    );
    return () => unsubscribe();
  }, []);

  const handleLogin = async () => {
    setAuthLoading(true);
    setErrorStatus(null);
    try {
      const result = await googleSignIn();
      if (result) {
        setUser(result.user);
        setToken(result.accessToken);
        setNeedsAuth(false);
        fetchFolderAndFiles(result.accessToken);
      }
    } catch (err: any) {
      console.error("Sign-in process failed:", err);
      setErrorStatus(err.message || "OAuth login window was cancelled or rejected.");
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    setErrorStatus(null);
    try {
      await logout();
      setUser(null);
      setToken(null);
      setNeedsAuth(true);
      setFiles([]);
      setAppFolderId(null);
      setViewingFile(null);
      setViewingContent(null);
    } catch (err: any) {
      setErrorStatus("Failed to sign out fully.");
    }
  };

  // Fetch or setup app folder & list existing files
  const fetchFolderAndFiles = async (accessToken: string) => {
    setIsSyncingFolder(true);
    setErrorStatus(null);
    try {
      // Find or create "Universal Numerology Blueprints" folder
      const folderId = await getOrCreateAppFolder(accessToken);
      setAppFolderId(folderId);
      
      // List markdown charts in this folder
      const driveList = await listBlueprintsFromDrive(accessToken, folderId);
      setFiles(driveList);
    } catch (err: any) {
      console.error("Failed to sync Drive records:", err);
      setErrorStatus("Could not verify Drive folder space. Try refreshing permissions.");
    } finally {
      setIsSyncingFolder(false);
    }
  };

  const manuallyRefreshFiles = async () => {
    if (!token || !appFolderId) return;
    setIsRefreshing(true);
    setErrorStatus(null);
    try {
      const driveList = await listBlueprintsFromDrive(token, appFolderId);
      setFiles(driveList);
      setSaveSuccess(null);
    } catch (err: any) {
      setErrorStatus("Refresh failed.");
    } finally {
      setIsRefreshing(false);
    }
  };

  // Core backup logic with name verification & write confirmation
  const handleSaveActiveBlueprint = async () => {
    if (!token || !appFolderId || !currentAnalysis || !user) {
      setErrorStatus("Missing active analysis context or Google authorization.");
      return;
    }

    setIsSaving(true);
    setErrorStatus(null);
    setSaveSuccess(null);

    try {
      const markdownPayload = generateMarkdownReport(currentAnalysis, user.displayName || "Spiritual Practitioner");
      const targetName = customFileName.endsWith(".md") ? customFileName : `${customFileName}.md`;

      // Check if file with same name already exists in files list to prevent destructive overwrite gaps
      const existingFile = files.find(f => f.name.toLowerCase() === targetName.toLowerCase());
      
      if (existingFile) {
        // Enforce the explicit user confirmation dialog required by rules
        setShowOverwriteConfirm({
          fileName: targetName,
          existingId: existingFile.id,
          content: markdownPayload
        });
        setIsSaving(false);
        return;
      }

      const fileId = await saveBlueprintToDrive(token, targetName, markdownPayload, appFolderId);
      setSaveSuccess(fileId);
      
      // Refresh list to show newly created item
      const updatedList = await listBlueprintsFromDrive(token, appFolderId);
      setFiles(updatedList);
    } catch (err: any) {
      setErrorStatus(`Save aborted: ${err.message || err}`);
    } finally {
      setIsSaving(false);
    }
  };

  // Explicit overwrite action (proceeds only after confirmation)
  const handleConfirmOverwrite = async () => {
    if (!showOverwriteConfirm || !token || !appFolderId) return;

    const { fileName, existingId, content } = showOverwriteConfirm;
    setIsSaving(true);
    setErrorStatus(null);
    setSaveSuccess(null);
    setShowOverwriteConfirm(null);

    try {
      await saveBlueprintToDrive(token, fileName, content, appFolderId, existingId);
      setSaveSuccess(existingId);
      
      const updatedList = await listBlueprintsFromDrive(token, appFolderId);
      setFiles(updatedList);
    } catch (err: any) {
      setErrorStatus(`Overwrite failed: ${err.message || err}`);
    } finally {
      setIsSaving(false);
    }
  };

  // File Viewer downloader
  const handleViewFile = async (file: DriveFile) => {
    if (!token) return;
    setViewingFile(file);
    setViewingContent(null);
    setIsDownloadingContent(true);
    setErrorStatus(null);
    try {
      const content = await downloadDriveFile(token, file.id);
      setViewingContent(content);
    } catch (err: any) {
      setErrorStatus(`Error loading document content: ${err.message}`);
      setViewingFile(null);
    } finally {
      setIsDownloadingContent(false);
    }
  };

  // Destructive delete option (conforms to specific user prompt validation)
  const handleDeleteFile = async (file: DriveFile) => {
    if (!token) return;

    // Conforms strictly: "Are you sure you want to delete <Name>? This action cannot be undone."
    const userConfirmed = window.confirm(`Permanently delete "${file.name}" from your Google Drive? This action cannot be undone.`);
    if (!userConfirmed) return;

    setDeletingFileId(file.id);
    setErrorStatus(null);
    try {
      await deleteDriveFile(token, file.id);
      setFiles(files.filter(f => f.id !== file.id));
      if (viewingFile?.id === file.id) {
        setViewingFile(null);
        setViewingContent(null);
      }
    } catch (err: any) {
      setErrorStatus(`Deletion failed: ${err.message}`);
    } finally {
      setDeletingFileId(null);
    }
  };

  // Quick load of preset coordinates back into app state (integrates drive with client input!)
  const handleLoadCoordinates = (file: DriveFile) => {
    if (!onLoadPreset) return;
    
    // Parse name from filename e.g. Elon_Musk_Cosmic_Blueprint.md -> "Elon Musk"
    const rawName = file.name
      .replace(/(_Cosmic_Blueprint)?\.md$/i, "")
      .replace(/_/g, " ");

    // We can signal parent to load and recalculate
    onLoadPreset(rawName, new Date().toISOString().split("T")[0]);
    setViewingFile(null);
  };

  // Filter files by search bar input
  const indexedFiles = files.filter(f => 
    f.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="bg-mystic-900/60 border border-mystic-800 rounded-2xl p-5 sm:p-6 shadow-xl space-y-6 relative overflow-hidden">
      
      {/* Dynamic Header */}
      <div className="flex items-center justify-between border-b border-mystic-800 pb-4">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 bg-mystic-950 rounded-lg flex items-center justify-center border border-mystic-800">
            <Cloud className="w-5 h-5 text-mystic-500 animate-pulse" />
          </div>
          <div>
            <h3 className="text-sm font-mono tracking-widest uppercase text-white font-medium">
              Google Drive Cloud Vault
            </h3>
            <p className="text-[10px] text-mystic-400 font-light uppercase tracking-wider">
              Backup & Read Akashic Blueprints
            </p>
          </div>
        </div>

        {user && (
          <button
            onClick={handleLogout}
            title="Disconnect Google Account"
            className="text-[10px] font-mono uppercase bg-red-950/20 border border-red-900/40 text-red-400 px-3 py-1.5 rounded-lg hover:bg-red-900/40 transition hover:text-white flex items-center gap-1.5 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Disconnect</span>
          </button>
        )}
      </div>

      {/* Error & Warning Banner */}
      {errorStatus && (
        <div className="bg-red-950/20 border border-red-900/55 p-3.5 rounded-xl flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
          <p className="text-[11px] text-red-200 leading-normal">{errorStatus}</p>
        </div>
      )}

      {/* 1. UNAUTHENTICATED STATE */}
      {needsAuth ? (
        <div className="py-8 text-center space-y-6 max-w-md mx-auto">
          <div className="w-16 h-16 bg-mystic-950 rounded-full flex items-center justify-center mx-auto border border-mystic-800 shadow-md">
            <Lock className="w-6 h-6 text-mystic-300" />
          </div>
          <div className="space-y-2">
            <h4 className="text-base font-display font-medium text-white tracking-wide">
              Secure Cloud Connectivity Required
            </h4>
            <p className="text-xs text-mystic-200 font-light leading-relaxed">
              Authenticate via Google to automatically construct the <span className="text-mystic-500 font-semibold font-mono">Universal Numerology Blueprints</span> folder in your personal Google Drive with permission to store analyses.
            </p>
          </div>

          {authLoading ? (
            <div className="flex justify-center py-2">
              <div className="w-6 h-6 border-2 border-mystic-500 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : (
            <div className="flex justify-center">
              {/* Official Google Material Sign In Button styled as requested */}
              <button 
                onClick={handleLogin}
                className="group flex items-center justify-between gap-4 bg-white hover:bg-mystic-50 text-gray-900 font-medium px-4 py-2.5 rounded-xl border border-gray-300 shadow transition cursor-pointer"
              >
                <div className="w-5 h-5 flex items-center justify-center shrink-0">
                  <svg version="1.1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" className="w-5 h-5 block">
                    <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"></path>
                    <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"></path>
                    <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"></path>
                    <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"></path>
                    <path fill="none" d="M0 0h48v48H0z"></path>
                  </svg>
                </div>
                <span className="text-xs font-semibold mr-1">Sign in with Google</span>
              </button>
            </div>
          )}
          <span className="text-[10px] uppercase font-mono tracking-widest text-[#555] block">
            🔒 Fully Sandboxed In-Memory Auth
          </span>
        </div>
      ) : (
        /* 2. AUTHENTICATED STATE */
        <div className="space-y-6">
          
          {/* Active Backup Action Panel */}
          <div className="bg-[#080808] rounded-xl border border-mystic-800/60 p-4">
            <h4 className="text-xs font-mono uppercase tracking-widest text-mystic-500 mb-3 flex items-center gap-1.5 font-semibold">
              <Save className="w-3.5 h-3.5" />
              Backup Current Astral Calculations
            </h4>

            {currentAnalysis ? (
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 bg-mystic-950 p-3 rounded-lg border border-mystic-900">
                  <div className="flex items-center gap-2">
                    <User className="w-4 h-4 text-mystic-500 shrink-0" />
                    <div>
                      <p className="text-[9px] uppercase font-mono text-mystic-400">Target Entity</p>
                      <span className="text-xs text-white font-mono font-bold">{currentAnalysis.name.value}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-mystic-500 shrink-0" />
                    <div>
                      <p className="text-[9px] uppercase font-mono text-mystic-400">Resonant Sums</p>
                      <span className="text-xs text-white font-mono font-bold">Resonances {currentAnalysis.name.energy} / {currentAnalysis.lifeChart.lifePath}</span>
                    </div>
                  </div>
                </div>

                {/* Input filename */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-mono text-mystic-400 uppercase tracking-widest block">
                    Custom File Name (.md)
                  </label>
                  <div className="flex items-center">
                    <input
                      type="text"
                      className="bg-mystic-950 border border-mystic-800 flex-1 px-3.5 py-2 rounded-l font-mono text-xs text-white focus:outline-none focus:border-mystic-500"
                      value={customFileName}
                      onChange={(e) => setCustomFileName(e.target.value)}
                      placeholder="Enter a filename for your blueprint"
                    />
                    <span className="bg-[#121212] border-y border-r border-mystic-800 text-[#555] text-xs px-3 py-2 rounded-r font-mono">
                      .md
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-4 pt-1">
                  <button
                    onClick={handleSaveActiveBlueprint}
                    disabled={isSaving || !customFileName.trim()}
                    className="flex-1 uppercase font-mono font-medium tracking-widest text-xs bg-mystic-500 hover:bg-mystic-400 text-mystic-950 px-4 py-2.5 rounded-lg flex items-center justify-center gap-2 transition disabled:opacity-50 cursor-pointer"
                  >
                    {isSaving ? (
                      <div className="flex items-center gap-2">
                        <div className="w-3.5 h-3.5 border-2 border-mystic-950 border-t-transparent rounded-full animate-spin" />
                        <span>Uploading...</span>
                      </div>
                    ) : (
                      <>
                        <Cloud className="w-3.5 h-3.5" />
                        <span>Back up to Drive</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            ) : (
              <div className="p-3 bg-mystic-950/20 border border-dashed border-mystic-900 rounded text-center">
                <p className="text-[11px] text-mystic-200">
                  No calculated report ready. Enter coordinates in the Vibrational Setup on the left first!
                </p>
              </div>
            )}

            {/* Save success flash card */}
            {saveSuccess && (
              <div className="mt-3.5 bg-emerald-950/10 border border-emerald-800/40 p-3 rounded-lg flex items-center gap-2.5">
                <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                <p className="text-[11px] text-emerald-200">
                  Beautiful! Blueprint successfully synced into your Google Drive vault.
                </p>
              </div>
            )}
          </div>

          {/* Overwrite Confirmation Overlay Card as required by Mutating Rules */}
          <AnimatePresence>
            {showOverwriteConfirm && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-yellow-950/10 border border-yellow-800/60 p-4 rounded-xl space-y-3"
              >
                <div className="flex items-start gap-2.5 text-yellow-500">
                  <AlertCircle className="w-4.5 h-4.5 shrink-0 mt-0.5 animate-bounce" />
                  <div>
                    <h5 className="font-mono text-xs uppercase tracking-widest text-yellow-400 font-bold">
                      Overwrite Existing File?
                    </h5>
                    <p className="text-[11px] text-yellow-200 leading-normal mt-1">
                      An astral blueprint with the identical name <code className="bg-yellow-950 p-0.5 rounded text-white font-mono break-all">{showOverwriteConfirm.fileName}</code> already exists in your folder. Overwrite it? This action modifies the file's current cloud state.
                    </p>
                  </div>
                </div>
                <div className="flex gap-2 justify-end">
                  <button
                    onClick={() => setShowOverwriteConfirm(null)}
                    className="bg-[#121212] hover:bg-[#1c1c1c] border border-mystic-800 text-mystic-200 text-[10px] font-mono uppercase px-3.5 py-1.5 rounded-lg transition cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleConfirmOverwrite}
                    className="bg-yellow-500 hover:bg-yellow-400 text-black text-[10px] font-mono uppercase px-3.5 py-1.5 rounded-lg transition font-bold cursor-pointer"
                  >
                    Confirm Overwrite
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Drive Explorer List Section */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-mono uppercase tracking-widest text-[#aaa] flex items-center gap-1.5 font-medium">
                <FolderOpen className="w-4 h-4 text-mystic-500" />
                Cosmic Files Explorer ({indexedFiles.length})
              </h4>
              <button
                onClick={manuallyRefreshFiles}
                disabled={isRefreshing || isSyncingFolder}
                className="text-mystic-400 hover:text-white transition flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider cursor-pointer"
              >
                <RefreshCw className={`w-3 h-3 ${isRefreshing || isSyncingFolder ? "animate-spin text-mystic-500" : ""}`} />
                <span>Refresh</span>
              </button>
            </div>

            {/* Search filter input */}
            <div className="relative">
              <Search className="absolute left-3.5 top-2.5 w-3.5 h-3.5 text-[#555]" />
              <input
                type="text"
                placeholder="Search archived blueprints..."
                className="w-full bg-[#080808] border border-mystic-800/80 rounded-xl pl-9 pr-4 py-2 text-xs text-white placeholder-[#444] font-mono focus:outline-none focus:border-mystic-500"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            {/* List scroll panel */}
            <div className="border border-mystic-800 rounded-xl bg-[#080808] max-h-60 overflow-y-auto divide-y divide-mystic-900">
              {isSyncingFolder ? (
                <div className="p-8 text-center text-xs text-mystic-400 font-mono">
                  <div className="w-5 h-5 border-2 border-mystic-500 border-t-transparent rounded-full animate-spin mx-auto mb-2.5" />
                  Loading Drive Records...
                </div>
              ) : indexedFiles.length === 0 ? (
                <div className="p-8 text-center text-xs text-mystic-300 font-mono font-light">
                  No files matched your active query. Click "Back up to Drive" to insert your first record!
                </div>
              ) : (
                indexedFiles.map((f) => (
                  <div key={f.id} className="p-3 sm:p-3.5 flex items-center justify-between gap-3 text-xs hover:bg-mystic-950/40 transition">
                    <div className="min-w-0 flex-1 flex items-center gap-2">
                      <div className="w-7 h-7 bg-mystic-950 rounded-md border border-mystic-800 flex items-center justify-center shrink-0">
                        <span className="text-[9px] font-bold text-mystic-500 font-mono">MD</span>
                      </div>
                      <div className="min-w-0">
                        <p className="text-white font-mono text-[11px] font-bold truncate" title={f.name}>
                          {f.name}
                        </p>
                        <p className="text-[9px] text-mystic-400 font-mono">
                          Saved: {f.createdTime ? new Date(f.createdTime).toLocaleString() : "Recently"}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 font-mono shrink-0">
                      {/* Read View */}
                      <button
                        onClick={() => handleViewFile(f)}
                        title="Display cosmic blueprint markdown text"
                        className="bg-mystic-950 border border-mystic-800 hover:border-mystic-500 p-1.5 rounded text-mystic-300 hover:text-white transition cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>

                      {/* Load coordinates */}
                      {onLoadPreset && (
                        <button
                          onClick={() => handleLoadCoordinates(f)}
                          title="Load coordinates back to Calculator"
                          className="bg-mystic-950 border border-mystic-800 hover:border-mystic-500 px-2 py-1 bg-mystic-950 rounded text-[10px] text-mystic-300 hover:text-white uppercase transition cursor-pointer"
                        >
                          Load
                        </button>
                      )}

                      {/* Delete destructive (conforms, prompt first) */}
                      <button
                        onClick={() => handleDeleteFile(f)}
                        disabled={deletingFileId === f.id}
                        title="Delete permanently from Google Drive"
                        className="bg-red-950/10 border border-red-900/30 hover:border-red-500 p-1.5 rounded text-red-400 hover:text-white hover:bg-red-900/40 transition cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Floating Modal Reading Panel / Overlay Viewer */}
      <AnimatePresence>
        {viewingFile && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4"
          >
            <motion.div 
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              className="bg-[#0b0a10] border border-mystic-800 rounded-2xl max-w-2xl w-full h-[80vh] flex flex-col shadow-2xl overflow-hidden"
            >
              {/* Modal Header */}
              <div className="p-4 sm:p-5 border-b border-mystic-800 bg-mystic-950 flex justify-between items-center gap-4">
                <div className="flex items-center gap-2 min-w-0">
                  <Sparkles className="w-5 h-5 text-mystic-500 animate-pulse shrink-0" />
                  <div className="min-w-0">
                    <h3 className="text-sm font-mono uppercase tracking-widest text-white truncate" title={viewingFile.name}>
                      {viewingFile.name}
                    </h3>
                    <p className="text-[10px] text-mystic-400 font-mono font-light">
                      Google Drive ID: {viewingFile.id}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => { setViewingFile(null); setViewingContent(null); }}
                  className="p-1 text-mystic-400 hover:text-white bg-[#121212] border border-mystic-800 hover:border-mystic-400 rounded-lg transition cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Modal Body / Viewer */}
              <div className="flex-1 overflow-y-auto p-5 sm:p-6 font-mono text-xs text-[#ccc] leading-relaxed bg-[#050409]">
                {isDownloadingContent ? (
                  <div className="h-full flex flex-col items-center justify-center gap-3">
                    <div className="w-6 h-6 border-2 border-mystic-500 border-t-transparent rounded-full animate-spin" />
                    <p className="text-[11px] text-mystic-300 uppercase">Extracting Akashic Blueprint Stream...</p>
                  </div>
                ) : viewingContent ? (
                  <pre className="whitespace-pre-wrap selection:bg-mystic-500 selection:text-black font-sans leading-relaxed text-sm">
                    {viewingContent}
                  </pre>
                ) : (
                  <p className="text-center text-red-400">Could not extract content variables.</p>
                )}
              </div>

              {/* Modal Footer actions */}
              <div className="p-4 bg-mystic-950 border-t border-mystic-850 flex justify-between gap-4 font-mono text-[11px]">
                <button
                  onClick={() => handleLoadCoordinates(viewingFile)}
                  className="bg-mystic-500 hover:bg-mystic-400 text-mystic-950 px-4 py-2 rounded-lg font-bold transition flex items-center gap-1.5 cursor-pointer"
                >
                  Load to Calculator
                </button>
                <button
                  onClick={() => {
                    const blob = new Blob([viewingContent || ""], { type: "text/markdown" });
                    const url = URL.createObjectURL(blob);
                    const link = document.createElement("a");
                    link.href = url;
                    link.download = viewingFile.name;
                    link.click();
                    URL.revokeObjectURL(url);
                  }}
                  disabled={!viewingContent}
                  className="bg-[#121212] hover:bg-[#1a1a1a] border border-mystic-800 px-4 py-2 rounded-lg transition flex items-center gap-1.5 text-white disabled:opacity-40 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download File Locally</span>
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
