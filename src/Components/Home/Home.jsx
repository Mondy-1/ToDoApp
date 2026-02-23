import React, { useState, useEffect, useContext } from 'react'
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import axios from 'axios';
import { UserContext } from '../UserProvider/UserProvider';

const taskSchema = z.object({
  title: z.string().min(3, "العنوان لازم يكون أكتر من 3 حروف"),
  description: z.string().min(10, "الوصف لازم يكون أكتر من 10 حروف"),
});

const updateSchema = z.object({
  title: z.string().min(3, "العنوان لازم يكون أكتر من 3 حروف"),
  description: z.string().min(10, "الوصف لازم يكون أكتر من 10 حروف"),
});

export default function Home() {
  let { token } = useContext(UserContext);
  const [tasks, setTasks] = useState([]);
  const [selectedTask, setSelectedTask] = useState(null); // ✅ الـ task اللي هيتعدل

  const getTasks = async () => {
    try {
      const response = await axios.get("https://todo-nti.vercel.app/todo/get-all", {
        headers: { token }
      });
      setTasks(response.data.todos);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    getTasks();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ✅ Add Form
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm({ resolver: zodResolver(taskSchema) });

  // ✅ Update Form
  const {
    register: registerUpdate,
    handleSubmit: handleSubmitUpdate,
    formState: { errors: errorsUpdate, isSubmitting: isSubmittingUpdate },
    reset: resetUpdate,
  } = useForm({ resolver: zodResolver(updateSchema) });

  const onSubmit = async (data) => {
    try {
      await axios.post("https://todo-nti.vercel.app/todo/create", data, {
        headers: { token }
      });
      getTasks();
      reset();
    } catch (error) {
      console.log(error);
    }
  };

  // ✅ Delete
  const deleteTask = async (id) => {
    try {
      await axios.delete(`https://todo-nti.vercel.app/todo/delete-todo/${id}`, {
        headers: { token }
      });
      getTasks();
    } catch (error) {
      console.log(error);
    }
  };

  // ✅ فتح الـ Modal وملي البيانات
  const openUpdateModal = (task) => {
    setSelectedTask(task);
    resetUpdate({ title: task.title, description: task.description });
  };

  // ✅ Update
  const onUpdate = async (data) => {
    try {
      await axios.patch(
        `https://todo-nti.vercel.app/todo/update-todo/${selectedTask._id}`,
        data,
        { headers: { token } }
      );
      getTasks();
      setSelectedTask(null);
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <div>
      <div className="container">
        {/* Add Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="mb-6 mt-[-140px] bg-gray-300 py-6 px-6 rounded-2xl">
          <div className="relative z-0 w-full mb-5 group">
            <input type="text" {...register("title")} id="title"
              className="block py-2.5 px-0 w-full text-sm text-heading bg-transparent border-0 border-b-2 border-default-medium appearance-none focus:outline-none focus:ring-0 focus:border-brand peer"
              placeholder=" " />
            <label htmlFor="title" className="absolute text-sm text-body duration-300 transform -translate-y-6 scale-75 top-3 -z-10 origin-[0] peer-focus:start-0 peer-focus:text-fg-brand peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-6">Title</label>
            {errors.title && <p className="text-red-600 text-xs mt-1">{errors.title.message}</p>}
          </div>

          <div className="relative z-0 w-full mb-5 group">
            <textarea {...register("description")} id="description" rows={4}
              className="block py-2.5 px-0 w-full text-sm text-heading bg-transparent border-0 border-b-2 border-default-medium appearance-none focus:outline-none focus:ring-0 focus:border-brand peer resize-none"
              placeholder=" " />
            <label htmlFor="description" className="absolute text-sm text-body duration-300 transform -translate-y-6 scale-75 top-3 -z-10 origin-[0] peer-focus:start-0 peer-focus:text-fg-brand peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-6">Description</label>
            {errors.description && <p className="text-red-600 text-xs mt-1">{errors.description.message}</p>}
          </div>

          <button type="submit" disabled={isSubmitting}
            className={`text-white cursor-pointer bg-brand box-border border border-transparent hover:bg-brand-strong focus:ring-4 focus:ring-brand-medium shadow-xs font-medium leading-5 rounded-base text-sm px-4 py-2.5 focus:outline-none flex items-center gap-2 transition-opacity ${isSubmitting ? "opacity-50 cursor-not-allowed" : ""}`}>
            {isSubmitting && (
              <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
              </svg>
            )}
            {isSubmitting ? "جاري الإضافة..." : "إضافة المهمة"}
          </button>
        </form>

        {/* Tasks Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-6">
          {tasks.map((task) => (
            <div key={task._id} className="bg-gray-300 py-4 px-5 rounded-2xl flex flex-col gap-3">
              <h3 className="text-heading font-semibold text-lg">{task.title}</h3>
              <p className="text-body text-sm flex-1">{task.description}</p>
              <div className="flex gap-2 mt-2">
                <button onClick={() => deleteTask(task._id)}
                  className="flex-1 text-white bg-red-500 hover:bg-red-600 font-medium rounded-base text-sm px-4 py-2 cursor-pointer">
                  Delete
                </button>
                <button onClick={() => openUpdateModal(task)}
                  className="flex-1 text-white bg-brand hover:bg-brand-strong font-medium rounded-base text-sm px-4 py-2 cursor-pointer">
                  Update
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* ✅ Update Modal */}
        {selectedTask && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-gray-300 py-6 px-6 rounded-2xl w-full max-w-md mx-4">
              <h2 className="text-heading font-semibold text-lg mb-4">تعديل المهمة</h2>
              
              <form onSubmit={handleSubmitUpdate(onUpdate)}>
                <div className="relative z-0 w-full mb-5 group">
                  <input type="text" {...registerUpdate("title")} id="update-title"
                    className="block py-2.5 px-0 w-full text-sm text-heading bg-transparent border-0 border-b-2 border-default-medium appearance-none focus:outline-none focus:ring-0 focus:border-brand peer"
                    placeholder=" " />
                  <label htmlFor="update-title" className="absolute text-sm text-body duration-300 transform -translate-y-6 scale-75 top-3 -z-10 origin-[0] peer-focus:start-0 peer-focus:text-fg-brand peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-6">Title</label>
                  {errorsUpdate.title && <p className="text-red-600 text-xs mt-1">{errorsUpdate.title.message}</p>}
                </div>

                <div className="relative z-0 w-full mb-5 group">
                  <textarea {...registerUpdate("description")} id="update-description" rows={4}
                    className="block py-2.5 px-0 w-full text-sm text-heading bg-transparent border-0 border-b-2 border-default-medium appearance-none focus:outline-none focus:ring-0 focus:border-brand peer resize-none"
                    placeholder=" " />
                  <label htmlFor="update-description" className="absolute text-sm text-body duration-300 transform -translate-y-6 scale-75 top-3 -z-10 origin-[0] peer-focus:start-0 peer-focus:text-fg-brand peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-6">Description</label>
                  {errorsUpdate.description && <p className="text-red-600 text-xs mt-1">{errorsUpdate.description.message}</p>}
                </div>

                <div className="flex gap-2">
                  <button type="button" onClick={() => setSelectedTask(null)}
                    className="flex-1 text-heading bg-gray-400 hover:bg-gray-500 font-medium rounded-base text-sm px-4 py-2 cursor-pointer">
                    إلغاء
                  </button>
                  <button type="submit" disabled={isSubmittingUpdate}
                    className={`flex-1 text-white bg-brand hover:bg-brand-strong font-medium rounded-base text-sm px-4 py-2 cursor-pointer flex items-center justify-center gap-2 ${isSubmittingUpdate ? "opacity-50 cursor-not-allowed" : ""}`}>
                    {isSubmittingUpdate && (
                      <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
                      </svg>
                    )}
                    {isSubmittingUpdate ? "جاري التعديل..." : "تعديل"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

      </div>
    </div>
  );
} 