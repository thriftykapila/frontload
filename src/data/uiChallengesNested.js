// Nested / recursive UI machine-coding challenges, merged into uiChallenges.
// Code is authored in template literals whose CONTENT has no backticks, no
// ${ } and no backslashes (so it survives embedding in the preview sandbox).

const challenge1 = {
  id: 'nested-comments',
  title: 'Nested comments',
  difficulty: 'Mid',
  tags: ['State', 'Recursion'],
  prompt:
    'Build a threaded comments widget. Render a tree of comments and their nested replies to arbitrary depth using a recursive component. Each comment has an inline reply box, and there is a top-level box to add a brand-new root comment. New comments appear immediately with an author and body, and indentation reflects nesting depth.',
  starter: {
    jsx: `function App() {
  // Seed an initial comment tree. Each node: { id, author, body, replies: [] }
  const [comments, setComments] = useState([
    { id: 1, author: 'Ada', body: 'First!', replies: [
      { id: 2, author: 'Lin', body: 'Nice one.', replies: [] },
    ] },
    { id: 3, author: 'Sam', body: 'Loving this thread.', replies: [] },
  ]);
  const nextId = useRef(4);

  // TODO: addReply(parentId, author, body) — recursively find parentId and push a reply
  // TODO: addRoot(author, body) — append a new top-level comment
  // TODO: a recursive <Comment> component that renders its own replies and a reply form

  return (
    <div className="nc">
      <h3>Comments</h3>
      {/* TODO: render the comment tree here */}
      {/* TODO: render the new-root-comment form here */}
    </div>
  );
}`,
    css: `.nc { font-family: system-ui; width: min(520px, 94vw); color: #222; }
.nc h3 { margin: 0 0 12px; }
.nc-node { border-left: 2px solid #e3e3e3; padding-left: 12px; margin-top: 12px; }
.nc-author { font-weight: 600; font-size: 14px; }
.nc-body { font-size: 14px; margin: 2px 0 6px; }
.nc-form { display: flex; gap: 6px; flex-wrap: wrap; margin: 6px 0; }
.nc-form input { padding: 6px 8px; border: 1px solid #ccc; border-radius: 8px; font-size: 13px; }
.nc-form input.author { width: 110px; }
.nc-form input.body { flex: 1; min-width: 140px; }
.nc button { padding: 6px 12px; border: 1px solid #4a90e2; background: #4a90e2; color: #fff; border-radius: 8px; cursor: pointer; font-size: 13px; }
.nc button.ghost { background: #fff; color: #4a90e2; }`,
  },
  criteria: [
    { group: 'Functional', text: 'Comments and their nested replies render to arbitrary depth via a recursive component.' },
    { group: 'Functional', text: 'Each comment has a reply box; submitting adds a reply nested under that comment immediately.' },
    { group: 'Functional', text: 'A top-level form adds a new root comment with author and body.' },
    { group: 'Accessibility', text: 'Every input has a label or aria-label and submit controls are real <button> elements.' },
    { group: 'Edge cases', text: 'Empty author/body submissions are ignored; new ids stay unique (incrementing counter, not random).' },
    { group: 'Edge cases', text: 'Indentation visually reflects nesting depth.' },
  ],
  hints: [
    'Model comments as a tree of { id, author, body, replies }. Keep the whole tree in one useState.',
    'Write a recursive Comment component that maps over node.replies and renders <Comment> for each.',
    'To add a reply, recursively rebuild the tree: when a node id matches the target, return a copy with the new reply appended; otherwise recurse into its replies.',
    'Use a useRef counter for ids so they stay stable and unique without Math.random or Date.now.',
  ],
  solution: {
    jsx: `function App() {
  const [comments, setComments] = useState([
    { id: 1, author: 'Ada', body: 'First!', replies: [
      { id: 2, author: 'Lin', body: 'Nice one.', replies: [
        { id: 5, author: 'Ada', body: 'Thanks Lin!', replies: [] },
      ] },
    ] },
    { id: 3, author: 'Sam', body: 'Loving this thread.', replies: [] },
  ]);
  const nextId = useRef(6);

  function insertReply(nodes, parentId, reply) {
    return nodes.map(function (n) {
      if (n.id === parentId) {
        return Object.assign({}, n, { replies: n.replies.concat([reply]) });
      }
      if (n.replies.length) {
        return Object.assign({}, n, { replies: insertReply(n.replies, parentId, reply) });
      }
      return n;
    });
  }

  function addReply(parentId, author, body) {
    const a = author.trim();
    const b = body.trim();
    if (!a || !b) return;
    const reply = { id: nextId.current++, author: a, body: b, replies: [] };
    setComments(function (prev) { return insertReply(prev, parentId, reply); });
  }

  function addRoot(author, body) {
    const a = author.trim();
    const b = body.trim();
    if (!a || !b) return;
    const node = { id: nextId.current++, author: a, body: b, replies: [] };
    setComments(function (prev) { return prev.concat([node]); });
  }

  function CommentForm(props) {
    const [author, setAuthor] = useState('');
    const [body, setBody] = useState('');
    const idBase = 'cf-' + props.formId;
    function submit(e) {
      e.preventDefault();
      props.onSubmit(author, body);
      setAuthor('');
      setBody('');
    }
    return (
      <form className="nc-form" onSubmit={submit}>
        <label className="sr-only" htmlFor={idBase + '-author'}>Your name</label>
        <input id={idBase + '-author'} className="author" placeholder="Name" value={author} onChange={function (e) { setAuthor(e.target.value); }} />
        <label className="sr-only" htmlFor={idBase + '-body'}>{props.bodyLabel}</label>
        <input id={idBase + '-body'} className="body" placeholder={props.placeholder} value={body} onChange={function (e) { setBody(e.target.value); }} />
        <button type="submit">{props.cta}</button>
      </form>
    );
  }

  function Comment(props) {
    const node = props.node;
    const [showReply, setShowReply] = useState(false);
    return (
      <div className="nc-node">
        <div className="nc-author">{node.author}</div>
        <div className="nc-body">{node.body}</div>
        <button type="button" className="ghost" aria-expanded={showReply} onClick={function () { setShowReply(function (s) { return !s; }); }}>
          {showReply ? 'Cancel' : 'Reply'}
        </button>
        {showReply ? (
          <CommentForm
            formId={node.id}
            bodyLabel={'Reply to ' + node.author}
            placeholder="Write a reply"
            cta="Post reply"
            onSubmit={function (author, body) { addReply(node.id, author, body); setShowReply(false); }}
          />
        ) : null}
        {node.replies.map(function (child) {
          return <Comment key={child.id} node={child} />;
        })}
      </div>
    );
  }

  return (
    <div className="nc">
      <h3>Comments</h3>
      {comments.map(function (c) { return <Comment key={c.id} node={c} />; })}
      <div className="nc-root">
        <h4>Add a comment</h4>
        <CommentForm formId="root" bodyLabel="New comment" placeholder="Write a comment" cta="Post" onSubmit={addRoot} />
      </div>
    </div>
  );
}`,
    css: `.nc { font-family: system-ui; width: min(520px, 94vw); color: #222; }
.nc h3 { margin: 0 0 12px; }
.nc h4 { margin: 16px 0 6px; font-size: 14px; }
.nc-node { border-left: 2px solid #e3e3e3; padding-left: 12px; margin-top: 12px; }
.nc-author { font-weight: 600; font-size: 14px; }
.nc-body { font-size: 14px; margin: 2px 0 6px; }
.nc-form { display: flex; gap: 6px; flex-wrap: wrap; margin: 6px 0; }
.nc-form input { padding: 6px 8px; border: 1px solid #ccc; border-radius: 8px; font-size: 13px; }
.nc-form input.author { width: 110px; }
.nc-form input.body { flex: 1; min-width: 140px; }
.nc button { padding: 6px 12px; border: 1px solid #4a90e2; background: #4a90e2; color: #fff; border-radius: 8px; cursor: pointer; font-size: 13px; }
.nc button.ghost { background: #fff; color: #4a90e2; }
.nc-root { border-top: 1px solid #eee; margin-top: 16px; }
.sr-only { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; border: 0; }`,
  },
};

const challenge2 = {
  id: 'nested-comments-actions',
  title: 'Nested comments — edit, delete & like',
  difficulty: 'Senior',
  tags: ['State', 'Recursion'],
  prompt:
    'Extend the threaded comments widget so every comment and reply can be edited inline (Save/Cancel), deleted (which removes it and its entire subtree), and liked (a toggle with a count). Replies can still be added at any depth. Use an immutable recursive helper to update, remove, or toggle-like a node by id anywhere in the tree.',
  starter: {
    jsx: `function App() {
  // Each node: { id, author, body, likes, likedByMe, replies: [] }
  const [comments, setComments] = useState([
    { id: 1, author: 'Ada', body: 'First!', likes: 2, likedByMe: false, replies: [
      { id: 2, author: 'Lin', body: 'Nice one.', likes: 0, likedByMe: false, replies: [] },
    ] },
    { id: 3, author: 'Sam', body: 'Loving this.', likes: 5, likedByMe: true, replies: [] },
  ]);
  const nextId = useRef(4);

  // TODO: updateNode(nodes, id, updater) — immutable recursive map that applies updater to the matching node
  // TODO: removeNode(nodes, id) — filter out the matching node (drops its subtree) at any depth
  // TODO: editBody / toggleLike / deleteNode / addReply built on the helpers above
  // TODO: a recursive <Comment> with inline edit mode (Save/Cancel), Delete, Like (aria-pressed), Reply

  return (
    <div className="nc">
      <h3>Comments</h3>
      {/* TODO: render the comment tree and the new-comment form */}
    </div>
  );
}`,
    css: `.nc { font-family: system-ui; width: min(540px, 94vw); color: #222; }
.nc h3 { margin: 0 0 12px; }
.nc-node { border-left: 2px solid #e3e3e3; padding-left: 12px; margin-top: 12px; }
.nc-author { font-weight: 600; font-size: 14px; }
.nc-body { font-size: 14px; margin: 2px 0 6px; }
.nc-actions { display: flex; gap: 8px; flex-wrap: wrap; }
.nc-form { display: flex; gap: 6px; flex-wrap: wrap; margin: 6px 0; }
.nc-form input { padding: 6px 8px; border: 1px solid #ccc; border-radius: 8px; font-size: 13px; }
.nc button { padding: 4px 10px; border: 1px solid #4a90e2; background: #fff; color: #4a90e2; border-radius: 8px; cursor: pointer; font-size: 13px; }
.nc button.primary { background: #4a90e2; color: #fff; }
.nc button.liked { background: #ffeaf0; border-color: #e0567f; color: #c23362; }`,
  },
  criteria: [
    { group: 'Functional', text: 'Any node can be edited inline with Save/Cancel; Save commits the new body, Cancel restores it.' },
    { group: 'Functional', text: 'Deleting a node removes it and all of its descendants from the tree.' },
    { group: 'Functional', text: 'Liking a node toggles a like and updates the visible count; replies can still be added at any depth.' },
    { group: 'Accessibility', text: 'The Like button uses aria-pressed to reflect the toggle state; all controls are real <button>s with labels.' },
    { group: 'Edge cases', text: 'Updates are immutable and target a node by id at any depth without mutating siblings; ids use an incrementing counter.' },
    { group: 'Edge cases', text: 'Saving an empty body is rejected; un-liking decrements back to the prior count.' },
  ],
  hints: [
    'Write two pure helpers: updateNode(nodes, id, updater) and removeNode(nodes, id). Both rebuild the tree immutably and recurse into replies.',
    'toggleLike is just updateNode with an updater that flips likedByMe and adds or subtracts 1 from likes.',
    'Keep edit state local to each Comment (a boolean plus a draft string) so only the edited node re-renders its form.',
    'Use aria-pressed={node.likedByMe} on the like button, and a useRef counter for new reply ids.',
  ],
  solution: {
    jsx: `function App() {
  const [comments, setComments] = useState([
    { id: 1, author: 'Ada', body: 'First!', likes: 2, likedByMe: false, replies: [
      { id: 2, author: 'Lin', body: 'Nice one.', likes: 0, likedByMe: false, replies: [
        { id: 5, author: 'Ada', body: 'Thanks Lin!', likes: 1, likedByMe: true, replies: [] },
      ] },
    ] },
    { id: 3, author: 'Sam', body: 'Loving this.', likes: 5, likedByMe: true, replies: [] },
  ]);
  const nextId = useRef(6);

  function updateNode(nodes, id, updater) {
    return nodes.map(function (n) {
      if (n.id === id) return updater(n);
      if (n.replies.length) {
        return Object.assign({}, n, { replies: updateNode(n.replies, id, updater) });
      }
      return n;
    });
  }

  function removeNode(nodes, id) {
    return nodes
      .filter(function (n) { return n.id !== id; })
      .map(function (n) {
        if (n.replies.length) {
          return Object.assign({}, n, { replies: removeNode(n.replies, id) });
        }
        return n;
      });
  }

  function editBody(id, body) {
    const b = body.trim();
    if (!b) return;
    setComments(function (prev) {
      return updateNode(prev, id, function (n) { return Object.assign({}, n, { body: b }); });
    });
  }

  function toggleLike(id) {
    setComments(function (prev) {
      return updateNode(prev, id, function (n) {
        const liked = !n.likedByMe;
        return Object.assign({}, n, { likedByMe: liked, likes: n.likes + (liked ? 1 : -1) });
      });
    });
  }

  function deleteNode(id) {
    setComments(function (prev) { return removeNode(prev, id); });
  }

  function addReply(parentId, author, body) {
    const a = author.trim();
    const b = body.trim();
    if (!a || !b) return;
    const reply = { id: nextId.current++, author: a, body: b, likes: 0, likedByMe: false, replies: [] };
    setComments(function (prev) {
      return updateNode(prev, parentId, function (n) {
        return Object.assign({}, n, { replies: n.replies.concat([reply]) });
      });
    });
  }

  function addRoot(author, body) {
    const a = author.trim();
    const b = body.trim();
    if (!a || !b) return;
    const node = { id: nextId.current++, author: a, body: b, likes: 0, likedByMe: false, replies: [] };
    setComments(function (prev) { return prev.concat([node]); });
  }

  function ReplyForm(props) {
    const [author, setAuthor] = useState('');
    const [body, setBody] = useState('');
    const idBase = 'rf-' + props.formId;
    function submit(e) {
      e.preventDefault();
      props.onSubmit(author, body);
      setAuthor('');
      setBody('');
    }
    return (
      <form className="nc-form" onSubmit={submit}>
        <label className="sr-only" htmlFor={idBase + '-author'}>Your name</label>
        <input id={idBase + '-author'} placeholder="Name" value={author} onChange={function (e) { setAuthor(e.target.value); }} />
        <label className="sr-only" htmlFor={idBase + '-body'}>{props.bodyLabel}</label>
        <input id={idBase + '-body'} placeholder={props.placeholder} value={body} onChange={function (e) { setBody(e.target.value); }} />
        <button type="submit" className="primary">{props.cta}</button>
      </form>
    );
  }

  function Comment(props) {
    const node = props.node;
    const [editing, setEditing] = useState(false);
    const [draft, setDraft] = useState(node.body);
    const [showReply, setShowReply] = useState(false);

    function startEdit() { setDraft(node.body); setEditing(true); }
    function save(e) { e.preventDefault(); editBody(node.id, draft); setEditing(false); }
    function cancel() { setDraft(node.body); setEditing(false); }

    return (
      <div className="nc-node">
        <div className="nc-author">{node.author}</div>
        {editing ? (
          <form className="nc-form" onSubmit={save}>
            <label className="sr-only" htmlFor={'edit-' + node.id}>Edit comment</label>
            <input id={'edit-' + node.id} value={draft} onChange={function (e) { setDraft(e.target.value); }} />
            <button type="submit" className="primary">Save</button>
            <button type="button" onClick={cancel}>Cancel</button>
          </form>
        ) : (
          <div className="nc-body">{node.body}</div>
        )}
        {editing ? null : (
          <div className="nc-actions">
            <button
              type="button"
              className={node.likedByMe ? 'liked' : ''}
              aria-pressed={node.likedByMe}
              aria-label={(node.likedByMe ? 'Unlike' : 'Like') + ' comment by ' + node.author}
              onClick={function () { toggleLike(node.id); }}
            >
              Like ({node.likes})
            </button>
            <button type="button" onClick={function () { setShowReply(function (s) { return !s; }); }} aria-expanded={showReply}>
              {showReply ? 'Cancel' : 'Reply'}
            </button>
            <button type="button" onClick={startEdit}>Edit</button>
            <button type="button" aria-label={'Delete comment by ' + node.author} onClick={function () { deleteNode(node.id); }}>Delete</button>
          </div>
        )}
        {showReply ? (
          <ReplyForm
            formId={node.id}
            bodyLabel={'Reply to ' + node.author}
            placeholder="Write a reply"
            cta="Post reply"
            onSubmit={function (author, body) { addReply(node.id, author, body); setShowReply(false); }}
          />
        ) : null}
        {node.replies.map(function (child) {
          return <Comment key={child.id} node={child} />;
        })}
      </div>
    );
  }

  return (
    <div className="nc">
      <h3>Comments</h3>
      {comments.map(function (c) { return <Comment key={c.id} node={c} />; })}
      <div className="nc-root">
        <h4>Add a comment</h4>
        <ReplyForm formId="root" bodyLabel="New comment" placeholder="Write a comment" cta="Post" onSubmit={addRoot} />
      </div>
    </div>
  );
}`,
    css: `.nc { font-family: system-ui; width: min(540px, 94vw); color: #222; }
.nc h3 { margin: 0 0 12px; }
.nc h4 { margin: 16px 0 6px; font-size: 14px; }
.nc-node { border-left: 2px solid #e3e3e3; padding-left: 12px; margin-top: 12px; }
.nc-author { font-weight: 600; font-size: 14px; }
.nc-body { font-size: 14px; margin: 2px 0 6px; }
.nc-actions { display: flex; gap: 8px; flex-wrap: wrap; }
.nc-form { display: flex; gap: 6px; flex-wrap: wrap; margin: 6px 0; }
.nc-form input { padding: 6px 8px; border: 1px solid #ccc; border-radius: 8px; font-size: 13px; flex: 1; min-width: 140px; }
.nc button { padding: 4px 10px; border: 1px solid #4a90e2; background: #fff; color: #4a90e2; border-radius: 8px; cursor: pointer; font-size: 13px; }
.nc button.primary { background: #4a90e2; color: #fff; }
.nc button.liked { background: #ffeaf0; border-color: #e0567f; color: #c23362; }
.nc-root { border-top: 1px solid #eee; margin-top: 16px; }
.sr-only { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; border: 0; }`,
  },
};

export const uiChallengesNested = [challenge1, challenge2];
