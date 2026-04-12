// PermitAttachments - file upload and management for permits
// Uses InstantDB $files storage via clientDb.storage.uploadFile()

import { useState, useRef } from 'react';
import { clientDb } from '../../lib/clientDb';
import { useAuth } from '../../lib/useAuth';
import { FileText, Image, Eye, Trash2 } from 'lucide-react';

interface PermitAttachmentsProps {
  permitId: string;
  permitType: 'device' | 'excavation';
  editMode: boolean;
}

export function PermitAttachments({ permitId, permitType, editMode }: PermitAttachmentsProps) {
  const { user } = useAuth();
  const { data } = clientDb.useQuery({
    permitFiles: {
      $: { where: { permitId, permitType } },
      file: {},
    },
  });

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  const isImage = (fileType: string) => fileType.startsWith('image/');

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    setUploading(true);
    try {
      for (const file of files) {
        // Upload to $files storage
        const { data: fileEntity } = await clientDb.storage.uploadFile(
          `permits/${permitId}/${file.name}`,
          file,
          { contentType: file.type }
        );

        // Create PermitFile metadata and link to $files
        const permitFileId = clientDb.id();
        await clientDb.transact([
          clientDb.tx.permitFiles[permitFileId]
            .create({
              permitId,
              permitType,
              fileName: file.name,
              fileType: file.type,
              uploadedBy: user?.id || 'anonymous',
              uploadedAt: Date.now(),
            })
            .link({ file: fileEntity.id })
            .link({
              [permitType === 'device' ? 'devicePermit' : 'excavationPermit']: permitId
            }),
        ]);
      }
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleDelete = (permitFileId: string) => {
    if (deleteConfirm === permitFileId) {
      clientDb.transact(clientDb.tx.permitFiles[permitFileId].delete());
      setDeleteConfirm(null);
    } else {
      setDeleteConfirm(permitFileId);
    }
  };

  const files = data?.permitFiles || [];

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <span style={styles.title}>الملفات</span>
        {editMode && (
          <label style={styles.uploadButton}>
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
            <span style={styles.uploadButtonText}>
              {uploading ? 'جارٍ الرفع...' : 'إرفاق ملف'}
            </span>
          </label>
        )}
      </div>

      {files.length === 0 ? (
        <p style={styles.emptyState}>لا توجد ملفات مرفقة</p>
      ) : (
        <div style={styles.fileList}>
          {files.map((file: any) => (
            <div key={file.id} style={styles.fileItem}>
              <div style={styles.fileIcon}>
                {isImage(file.fileType) ? (
                  <Image size={20} color="#6B7280" />
                ) : (
                  <FileText size={20} color="#6B7280" />
                )}
              </div>
              <div style={styles.fileInfo}>
                <span style={styles.fileName} title={file.fileName}>
                  {file.fileName.length > 30
                    ? file.fileName.slice(0, 27) + '...'
                    : file.fileName}
                </span>
                {file.file && (
                  <span style={styles.fileMeta}>
                    {file.file.url ? 'متاح' : ''}
                  </span>
                )}
              </div>
              <div style={styles.fileActions}>
                {file.file?.url && (
                  <a
                    href={file.file.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="عرض"
                    style={styles.iconButton}
                  >
                    <Eye size={16} color="#2563EB" />
                  </a>
                )}
                {editMode && (
                  deleteConfirm === file.id ? (
                    <div style={styles.confirmDelete}>
                      <button
                        onClick={() => handleDelete(file.id)}
                        style={{ ...styles.iconButton, ...styles.confirmBtn }}
                        aria-label="تأكيد الحذف"
                      >
                        <Trash2 size={16} color="#DC2626" />
                      </button>
                      <button
                        onClick={() => setDeleteConfirm(null)}
                        style={{ ...styles.iconButton, ...styles.cancelBtn }}
                        aria-label="إلغاء"
                      >
                        <span style={{ fontSize: '12px', color: '#6B7280' }}>✕</span>
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => handleDelete(file.id)}
                      style={styles.iconButton}
                      aria-label="حذف"
                    >
                      <Trash2 size={16} color="#DC2626" />
                    </button>
                  )
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {deleteConfirm && (
        <div style={styles.confirmMessage}>
          تأكيد الحذف: هل أنت متأكد؟
        </div>
      )}
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    fontSize: '14px',
    fontWeight: 600,
    color: '#08060d',
  },
  uploadButton: {
    display: 'inline-flex',
    alignItems: 'center',
    padding: '8px 16px',
    fontSize: '14px',
    fontWeight: 500,
    color: '#374151',
    backgroundColor: '#FFFFFF',
    border: '1px solid #E5E4E7',
    borderRadius: '8px',
    cursor: 'pointer',
  },
  uploadButtonText: {
    display: 'inline-block',
  },
  emptyState: {
    fontSize: '14px',
    color: '#94A3B8',
    textAlign: 'center',
    padding: '20px 0',
  },
  fileList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  fileItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '12px',
    backgroundColor: '#F8FAFC',
    borderRadius: '8px',
  },
  fileIcon: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '36px',
    height: '36px',
    backgroundColor: '#FFFFFF',
    borderRadius: '6px',
    border: '1px solid #E5E4E7',
  },
  fileInfo: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    gap: '2px',
    minWidth: 0,
  },
  fileName: {
    fontSize: '14px',
    fontWeight: 500,
    color: '#08060d',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  fileMeta: {
    fontSize: '12px',
    color: '#94A3B8',
    fontVariantNumeric: 'tabular-nums',
  },
  fileActions: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  iconButton: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '32px',
    height: '32px',
    backgroundColor: 'transparent',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
    textDecoration: 'none',
  },
  confirmDelete: {
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
  },
  confirmBtn: {
    backgroundColor: '#FEE2E2',
  },
  cancelBtn: {
    backgroundColor: '#F1F5F9',
  },
  confirmMessage: {
    fontSize: '14px',
    fontWeight: 500,
    color: '#DC2626',
    textAlign: 'center',
    padding: '8px',
    backgroundColor: '#FEE2E2',
    borderRadius: '6px',
  },
};

export default PermitAttachments;