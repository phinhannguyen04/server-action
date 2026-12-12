import { query } from "@/lib/db";
import { connection } from "next/server";
import { addTodo, deleteTodo } from "./action";
import { Suspense } from "react";


async function TodoList() {
    /* Đọc dữ liệu lúc có request, k prerender lúc build.**/
    await connection()

    const { rows = [] } = await query<{ id: number; title: string}>(
        'SELECT id AS "id", title AS "title" FROM todos ORDER BY id DESC'
    )

    return (
        <ul className="space-y-2">
            {
                rows.map((todo) => (
                    <li key={todo.id} className="flex justify-between gap-4">
                        <span>{todo.title}</span>
                        <form action={deleteTodo.bind(null, todo.id)}>
                            <button className="text-red-600">Xóa</button>
                        </form>
                    </li>
                ))
            }
        </ul>
    )
}

export default function TodosPage() {
    return (
        <main className="mx-auto w-full max-w-md space-y-4 p-8">
            <form action={addTodo} className="flex gap-2">
                <input name="title" required maxLength={200} className="flex-1 rounded border px-2" />
                <button className="rounded border px-3 py-1">Thêm</button>
            </form>

            <Suspense fallback={ <p>Loading...</p> }>
                <TodoList />
            </Suspense>

        </main>
    )
}