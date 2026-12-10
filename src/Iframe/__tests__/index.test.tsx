import * as React from 'react';
import {createElement as h} from 'react';
import {render, unmountComponentAtNode} from 'react-dom';
import {Iframe} from '..';

describe('<Iframe>', () => {
  let container: HTMLDivElement;
  beforeEach(() => {
    container = document.createElement('div');
    document.body.appendChild(container);
  });
  afterEach(() => {
    unmountComponentAtNode(container);
    document.body.removeChild(container);
  });
  const frame = () => container.querySelector('iframe') as HTMLIFrameElement;

  it('renders children in the iframe document and forwards attributes', () => {
    render(<Iframe title="Preview" className="preview"><p>Hello</p></Iframe>, container);
    expect(frame().title).toBe('Preview');
    expect(frame().className).toBe('preview');
    expect(frame().contentDocument.body.textContent).toBe('Hello');
    expect(container.querySelector('p')).toBeNull();
  });

  it('updates children without replacing the host frame', () => {
    render(<Iframe>First</Iframe>, container);
    const original = frame();
    render(<Iframe>Second</Iframe>, container);
    expect(frame()).toBe(original);
    expect(frame().contentDocument.body.textContent).toBe('Second');
  });

  it('keeps child events and bubbling through the React parent', () => {
    const child = jest.fn();
    const parent = jest.fn();
    render(<div onClick={parent}><Iframe><button onClick={child}>Click</button></Iframe></div>, container);
    frame().contentDocument.querySelector('button').click();
    expect(child).toHaveBeenCalledTimes(1);
    expect(parent).toHaveBeenCalledTimes(1);
  });

  it('preserves context across the document boundary', () => {
    const Context = React.createContext('default');
    render(<Context.Provider value="provided"><Iframe>
      <Context.Consumer>{value => <span>{value}</span>}</Context.Consumer>
    </Iframe></Context.Provider>, container);
    expect(frame().contentDocument.body.textContent).toBe('provided');
  });

  it('calls the supplied load handler after preparing the portal', () => {
    const onLoad = jest.fn();
    render(<Iframe onLoad={onLoad}>Loaded</Iframe>, container);
    frame().dispatchEvent(new Event('load'));
    expect(onLoad).toHaveBeenCalledTimes(1);
    expect(frame().contentDocument.body.textContent).toBe('Loaded');
  });

  it('remounts children when navigation replaces the document body', () => {
    const mounted = jest.fn();
    const unmounted = jest.fn();
    class Child extends React.Component {
      componentDidMount () { mounted(); }
      componentWillUnmount () { unmounted(); }
      render () { return <span>Reloaded</span>; }
    }
    render(<Iframe><Child /></Iframe>, container);
    const doc = frame().contentDocument;
    const body = doc.createElement('body');
    doc.documentElement.replaceChild(body, doc.body);
    frame().dispatchEvent(new Event('load'));
    expect(body.textContent).toBe('Reloaded');
    expect(mounted).toHaveBeenCalledTimes(2);
    expect(unmounted).toHaveBeenCalledTimes(1);
  });

  it('does not throw when the iframe document is inaccessible', () => {
    render(<Iframe>Content</Iframe>, container);
    Object.defineProperty(frame(), 'contentDocument', {
      get: () => { throw new Error('Cross-origin access denied'); }
    });
    expect(() => frame().dispatchEvent(new Event('load'))).not.toThrow();
  });

  it('unmounts portal children with the host', () => {
    const dispose = jest.fn();
    class Child extends React.Component {
      componentWillUnmount () { dispose(); }
      render () { return <span>Child</span>; }
    }
    render(<Iframe><Child /></Iframe>, container);
    unmountComponentAtNode(container);
    expect(dispose).toHaveBeenCalledTimes(1);
  });
});
