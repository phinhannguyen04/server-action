"use server"

import { query } from "@/lib/db";
import { refresh, updateTag } from "next/cache";

export async function addTodo(formData: FormData) {
    const title = String(formData.get('title') ?? "").trim()
    if(!title || title.length > 200) return

    await query("INSERT INTO todos (title) VALUES (:title)", { title })
    refresh()
}

export async function deleteTodo(id: number) {
    if(!Number.isInteger(id)) return
    await query("DELETE FROM todos WHERE id = :id", { id })
    refresh()
}