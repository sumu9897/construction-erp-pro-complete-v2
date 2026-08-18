import type {HTMLAttributes,PropsWithChildren} from 'react';import {cn} from '../../utils/cn';
export function Card({className,...props}:PropsWithChildren<HTMLAttributes<HTMLDivElement>>){return <div className={cn('rounded-2xl border border-slate-200/80 bg-white shadow-soft',className)} {...props}/>}
export function CardHeader({className,...props}:PropsWithChildren<HTMLAttributes<HTMLDivElement>>){return <div className={cn('flex items-center justify-between gap-4 border-b border-slate-100 px-5 py-4',className)} {...props}/>}
export function CardContent({className,...props}:PropsWithChildren<HTMLAttributes<HTMLDivElement>>){return <div className={cn('p-5',className)} {...props}/>}
