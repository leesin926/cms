export {}

declare module '*.vue' {
  import { DefineComponent } from 'vue'
  const component: DefineComponent<{}, {}, any>
  export default component
}

interface IAnyObject {
  [key: string]: any
}

type IAnyFunction = (...args: any[]) => any
