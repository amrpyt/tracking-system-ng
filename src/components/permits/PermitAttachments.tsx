// PermitAttachments - file upload and management for permits

import { useState, useRef, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../lib/useAuth';
import { FileText, Image, Eye, Trash2, Upload } from 'lucide-react';
import type { PermitFileRecord } from '../../lib/types';

interface PermitAttachmentsProps {
  permitId: string;
  permitType: 'device' | 'excavation';
  editMode: boolean;
}

export function PermitAttachments({ permitId, permitType, editMode }: PermitAttachmentsProps) {
  const { user } = useAuth();
  const [files, setFiles] = useState<PermitFileRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    const fetchFiles = async () => {
      const { data, error } = await supabase
        .from('permit_files')
        .select('*')
        .eq('permit_id', permitId)
        .eq('permit_type', permitType);

      if (!error && data) {
        setFiles(data as PermitFileRecord[]);
      }
      setIsLoading(false);
    };

    fetchFiles();
  }, [permitId, permitType]);

  const isImage = (fileType: string) => fileType.startsWith('image/');

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(e.target.files || []);
    if (selectedFiles.length === 0) return;

    setUploading(true);
    try {
      for (const file of selectedFiles) {
        const filePath = `permits/${permitId}/${crypto.randomUUID()}_${file.name}`;

        const { error: uploadError } = await supabase.storage
          .from('permits')
          .upload(filePath, file, { contentType: file.type });

        if (uploadError) throw uploadError;

        const { data: urlData } = supabase.storage.from('permits').getPublicUrl(filePath);

        const { error: insertError } = await supabase.from('permit_files').insert({
          permit_id: permitId,
          permit_type: permitType,
          file_name: file.name,
          file_url: urlData.publicUrl,
          uploaded_by: user?.id || 'anonymous',
        });

        if (insertError) throw insertError;
      }

      // Refresh files list
      const { data } = await supabase
        .from('permit_files')
        .select('*')
        .eq('permit_id', permitId)
        .eq('permit_type', permitType);

      if (data) setFiles(data as PermitFileRecord[]);
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleDelete = async (fileId: string) => {
    if (deleteConfirm === fileId) {
      const file = files.find((f) => f.id === fileId);
      if (file?.file_url) {
        // Extract path from URL for storage deletion
        const urlParts = file.file_url.split('/permits/');
        if (urlParts.length > 1) {
          await supabase.storage.from('permits').remove([`permits/${urlParts[1]}`]);
        }
      }

      await supabase.from('permit_files').delete().eq('id', fileId);
      setFiles((prev) => prev.filter((f) => f.id !== fileId));
      setDeleteConfirm(null);
    } else {
      setDeleteConfirm(fileId);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <span style={styles.title}>الملفات</span>
        {editMode && (
          <label className="btn btn-outline btn-sm">
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.jpg,.jpeg,.png"
              multiple
              onChange={handleFileChange}
              style={{ display: 'none' }}
              aria-label="إرفاق ملف"
              disabled={uploading}
            />
            <Upload size={14} />
            {uploading ? 'جارٍ الرفع...' : 'إرفاق ملف'}
          </label>
        )}
      </div>

      {isLoading ? (
        <div style={styles.loading}>جارٍ التحميل...</div>
      ) : files.length === 0 ? (
        <div className="empty-state" style={styles.emptyState}>
          <FileText size={32} className="empty-state-icon" style={{ opacity: 0.4 }} />
          <p className="empty-state-body">لا توجد ملفات مرفقة</p>
        </div>
      ) : (
        <div style={styles.fileList}>
          {files.map((file) => (
            <div key={file.id} className="card" style={styles.fileItem}>
              <div style={styles.fileIcon}>
                {isImage('') ? (
                  <Image size={20} color="var(--text)" />
                ) : (
                  <FileText size={20} color="var(--text)" />
                )}
              </div>
              <div style={styles.fileInfo}>
                <span style={styles.fileName} title={file.file_name}>
                  {file.file_name.length > 30
                    ? file.file_name.slice(0, 27) + '...'
                    : file.file_name}
                </span>
                {file.file_url && (
                  <span style={styles.fileMeta}>متاح</span>
                )}
              </div>
              <div style={styles.fileActions}>
                {file.file_url && (
                  <a
                    href={file.file_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="عرض"
                    className="btn btn-ghost btn-sm"
                  >
                    <Eye size={16} />
                  </a>
                )}
                {editMode && (
                  deleteConfirm === file.id ? (
                    <div style={styles.confirmDelete}>
                      <button
                        className="btn btn-danger btn-sm"
                        onClick={() => handleDelete(file.id)}
                        aria-label="تأكيد الحذف"
                      >
                        <Trash2 size={14} />
                      </button>
                      <button
                        className="btn btn-outline btn-sm"
                        onClick={() => setDeleteConfirm(null)}
                        aria-label="إلغاء"
                      >
                        ✕
                      </button>
                    </div>
                  ) : (
                    <button
                      className="btn btn-ghost btn-sm"
                      onClick={() => handleDelete(file.id)}
                      aria-label="حذف"
                    >
                      <Trash2 size={16} color="var(--error)" />
                    </button>
                  )
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    gap: 'var(--space-3)',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    fontSize: 'var(--text-sm)',
    fontWeight: 600,
    color: 'var(--text-h)',
  },
  loading: {
    padding: 'var(--space-6)',
    textAlign: 'center',
    fontSize: 'var(--text-sm)',
    color: 'var(--text)',
  },
  emptyState: {
    padding: 'var(--space-6)',
  },
  fileList: {
    display: 'flex',
    flexDirection: 'column',
    gap: 'var(--space-2)',
  },
  fileItem: {
    display: 'flex',
    alignItems: 'center',
    gap: 'var(--space-3)',
    padding: 'var(--space-3)',
    backgroundColor: 'var(--bg)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-md)',
  },
  fileIcon: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '36px',
    height: '36px',
    backgroundColor: 'rgba(0,0,0,0.03)',
    borderRadius: 'var(--radius-sm)',
    border: '1px solid var(--border)',
    flexShrink: 0,
  },
  fileInfo: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    gap: 'var(--space-1)',
    minWidth: 0,
  },
  fileName: {
    fontSize: 'var(--text-sm)',
    fontWeight: 500,
    color: 'var(--text-h)',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap' as const,
  },
  fileMeta: {
    fontSize: 'var(--text-xs)',
    color: 'var(--text)',
    fontVariantNumeric: 'tabular-nums',
  },
  fileActions: {
    display: 'flex',
    alignItems: 'center',
    gap: 'var(--space-1)',
  },
  confirmDelete: {
    display: 'flex',
    alignItems: 'center',
    gap: 'var(--space-1)',
  },
};

export default PermitAttachments;
