const AdminTable = () => (
  <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm shadow-slate-950/5">
    <div className="grid grid-cols-3 border-b border-slate-200 bg-slate-50 px-5 py-3 text-sm font-semibold text-slate-600">
      <span>Name</span>
      <span>Status</span>
      <span className="text-right">Action</span>
    </div>
    <div className="px-5 py-8 text-center text-sm text-slate-500">
      Admin data tables will be connected in the dedicated admin prompts.
    </div>
  </div>
);

export default AdminTable;
