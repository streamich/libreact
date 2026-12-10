import * as React from 'react';
import {createPortal} from 'react-dom';

export interface IIframeProps extends React.IframeHTMLAttributes<HTMLIFrameElement> {
}

export interface IIframeState {
  body: HTMLElement;
}

export class Iframe extends React.Component<IIframeProps, IIframeState> {
  state: IIframeState = {body: null};
  el: HTMLIFrameElement = null;

  ref = (el: HTMLIFrameElement) => {
    this.el = el;
  };

  componentDidMount () {
    this.updateBody();
  }

  updateBody = () => {
    let body: HTMLElement = null;
    // Cross-origin and sandboxed documents cannot host a parent-owned portal.
    try {
      body = this.el && this.el.contentDocument && this.el.contentDocument.body;
    } catch (error) {
      body = null;
    }
    if (body !== this.state.body) {
      this.setState({body});
    }
  };

  onLoad = (event: React.SyntheticEvent<HTMLIFrameElement>) => {
    this.updateBody();
    if (this.props.onLoad) {
      this.props.onLoad(event);
    }
  };

  render () {
    const {children, onLoad, ...props} = this.props;
    const {body} = this.state;
    return React.createElement('iframe', {...props, ref: this.ref, onLoad: this.onLoad},
      body ? createPortal(children, body) : null
    );
  }
}
