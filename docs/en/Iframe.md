# `<Iframe>`

Renders React children in a same-origin iframe document using a portal. Children
keep their React context and events bubble through the React component tree.

## Usage

```jsx
import {Iframe} from 'libreact/lib/Iframe';

<Iframe title="Preview" style={{width: 400, height: 200}}>
  <button onClick={() => console.log('clicked')}>Click me</button>
</Iframe>
```

## Props

Accepts standard iframe attributes and `children`. The `onLoad` callback is
forwarded; children mount once the frame body is available and remount when a
new document body loads. Parent styles do not cross the document boundary.

The default empty iframe is same-origin. Cross-origin URLs and sandbox settings
without `allow-same-origin` prevent portal rendering; the host iframe still
renders. This component does not bypass browser origin or sandbox restrictions.
Server rendering emits only the host iframe, without accessing the DOM.
