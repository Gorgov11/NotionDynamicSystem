import React, { useEffect, useRef } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Placeholder from '@tiptap/extension-placeholder';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { useWebSocket } from '@/hooks/useWebSocket';
import { type Block } from '@shared/schema';

interface BlockEditorProps {
  pageId: string;
  blocks?: Block[];
  onBlockUpdate?: (blockId: string, content: any) => void;
}

export function BlockEditor({ pageId, blocks = [], onBlockUpdate }: BlockEditorProps) {
  const { sendMessage } = useWebSocket();
  const queryClient = useQueryClient();
  const editorRef = useRef<HTMLDivElement>(null);

  const updateBlockMutation = useMutation({
    mutationFn: async ({ id, content, type }: { id?: string; content: any; type?: string }) => {
      if (id) {
        return await apiRequest('PATCH', `/api/blocks/${id}`, { content, pageId });
      } else {
        return await apiRequest('POST', '/api/blocks', {
          pageId,
          content,
          type: type || 'paragraph',
          position: blocks.length,
        });
      }
    },
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['/api/pages', pageId, 'blocks'] });
      sendMessage({
        type: 'block_update',
        data: { pageId, blockId: variables.id, content: variables.content },
      });
      
      if (onBlockUpdate && variables.id) {
        onBlockUpdate(variables.id, variables.content);
      }
    },
  });

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        bulletList: {
          keepMarks: true,
          keepAttributes: false,
        },
        orderedList: {
          keepMarks: true,
          keepAttributes: false,
        },
      }),
      Placeholder.configure({
        placeholder: ({ node }) => {
          if (node.type.name === 'heading') {
            return "What's the title?";
          }
          return "Type '/' for commands...";
        },
      }),
    ],
    content: blocks.length > 0 ? blocks[0]?.content : '<p></p>',
    editorProps: {
      attributes: {
        class: 'notion-editor prose prose-sm sm:prose lg:prose-lg xl:prose-2xl mx-auto focus:outline-none',
        'data-testid': 'block-editor',
      },
    },
    onUpdate: ({ editor }) => {
      const content = editor.getJSON();
      
      // Debounce updates
      if (blocks.length > 0) {
        const blockId = blocks[0]?.id;
        updateBlockMutation.mutate({ id: blockId, content });
      } else {
        updateBlockMutation.mutate({ content, type: 'paragraph' });
      }
    },
    onCreate: ({ editor }) => {
      // Focus editor on mount
      setTimeout(() => {
        editor.commands.focus();
      }, 100);
    },
  });

  // Handle slash commands
  useEffect(() => {
    if (!editor) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === '/') {
        // Show slash command menu - simplified version
        const currentPos = editor.state.selection.$anchor.pos;
        const currentNode = editor.state.selection.$anchor.node();
        
        // Insert text and then replace with command
        setTimeout(() => {
          const text = editor.getText();
          if (text.includes('/')) {
            // Simple slash commands
            if (text.includes('/h1')) {
              editor.chain().focus().toggleHeading({ level: 1 }).run();
              event.preventDefault();
            } else if (text.includes('/h2')) {
              editor.chain().focus().toggleHeading({ level: 2 }).run();
              event.preventDefault();
            } else if (text.includes('/h3')) {
              editor.chain().focus().toggleHeading({ level: 3 }).run();
              event.preventDefault();
            } else if (text.includes('/bullet')) {
              editor.chain().focus().toggleBulletList().run();
              event.preventDefault();
            } else if (text.includes('/number')) {
              editor.chain().focus().toggleOrderedList().run();
              event.preventDefault();
            } else if (text.includes('/quote')) {
              editor.chain().focus().toggleBlockquote().run();
              event.preventDefault();
            } else if (text.includes('/code')) {
              editor.chain().focus().toggleCodeBlock().run();
              event.preventDefault();
            }
          }
        }, 10);
      }
    };

    const editorElement = editorRef.current?.querySelector('.ProseMirror');
    if (editorElement) {
      editorElement.addEventListener('keydown', handleKeyDown);
      return () => {
        editorElement.removeEventListener('keydown', handleKeyDown);
      };
    }
  }, [editor]);

  // Update editor content when blocks change
  useEffect(() => {
    if (editor && blocks.length > 0 && blocks[0]?.content) {
      const currentContent = editor.getJSON();
      const newContent = blocks[0].content;
      
      // Only update if content is different to avoid cursor jumps
      if (JSON.stringify(currentContent) !== JSON.stringify(newContent)) {
        editor.commands.setContent(newContent);
      }
    }
  }, [blocks, editor]);

  if (!editor) {
    return <div className="animate-pulse h-32 bg-muted rounded" />;
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div ref={editorRef} className="min-h-[200px]">
        <EditorContent editor={editor} />
      </div>
      
      {/* Slash command hint */}
      <div className="mt-4 text-xs text-muted-foreground">
        <p>Try typing "/" followed by commands like h1, h2, bullet, number, quote, or code</p>
      </div>
    </div>
  );
}
