"use client";

import ClaudiaAssistant from "./ClaudiaAssistant";
import styles from "./TasksDueView.module.css";

function formatDueDate(dateString) {
	const [year, month, day] = dateString.split("-").map(Number);
	return new Date(year, month - 1, day).toLocaleDateString("en-US", {
		month: "short",
		day: "numeric",
	});
}

function isPriorityListOutdated(priorityList, tasks) {
	if (!Array.isArray(priorityList?.sourceAssignments)) return true;

	const openTasks = tasks.filter((task) => !task.completed);
	if (openTasks.length !== priorityList.sourceAssignments.length) return true;

	return priorityList.sourceAssignments.some((savedAssignment) => {
		const current = openTasks.find((task) => task.id === savedAssignment.id);
		const updatedAt = current?.updatedAt ? new Date(current.updatedAt).toISOString() : "";
		return !current || updatedAt !== savedAssignment.updatedAt;
	});
}

export default function TasksDueView({
	tasks,
	isLoading,
	error,
	onToggleTask,
	onAskClaudia,
	priorityList,
	priorityLoading,
	priorityError,
}) {
	const sortedTasks = [...tasks].sort((first, second) =>
		first.dueDate.localeCompare(second.dueDate)
	);
	const priorityIsOutdated = priorityList && !isLoading && isPriorityListOutdated(priorityList, tasks);

	return (
		<>
			{(priorityList || priorityLoading || priorityError) && (
				<section className={styles.priorityPanel} aria-labelledby="priority-list-heading">
					<h2 className={styles.priorityHeading} id="priority-list-heading">
						Generated Assignment Ranking Priority List
						{priorityIsOutdated && <span className={styles.outdated}> (Outdated)</span>}
					</h2>
					{priorityLoading && <p className={styles.message} role="status">Building your ranked list...</p>}
					{priorityError && <p className={styles.priorityError} role="alert">{priorityError}</p>}
					{!priorityLoading && !priorityError && priorityList?.items?.length === 0 && (
						<p className={styles.message}>There are no unfinished assignments to rank.</p>
					)}
					{!priorityLoading && !priorityError && priorityList?.items?.length > 0 && (
						<ol className={styles.priorityItems}>
							{priorityList.items.map((item) => (
								<li className={styles.priorityItem} key={item.assignmentId}>
									<span className={styles.priorityDueDate}>
										{item.dueDate ? formatDueDate(item.dueDate.slice(0, 10)) : "No due date"}
									</span>
									<div className={styles.priorityAssignment}>
										<span className={styles.priorityTitle}>
											{item.rank}. {item.title}
										</span>
										<span className={styles.priorityCourse}>{item.course}</span>
									</div>
									<span className={styles.priorityInfoWrap}>
										<button
											className={styles.priorityInfo}
											type="button"
											aria-label="Show why this assignment was ranked here"
											aria-describedby={`priority-reason-${item.assignmentId}`}
										>
											i
										</button>
										<span
											className={styles.priorityTooltip}
											id={`priority-reason-${item.assignmentId}`}
											role="tooltip"
										>
											{item.reason}
										</span>
									</span>
								</li>
							))}
						</ol>
					)}
				</section>
			)}

			<section className={styles.deadlines}>
				<div className={styles.headingRow}>
					<h1 className={styles.heading}>Upcoming Deadlines</h1>
					<ClaudiaAssistant onAsk={onAskClaudia} />
				</div>
				{error && <p className={styles.message} role="alert">{error}</p>}
				{!error && isLoading && <p className={styles.message} role="status">Loading assignments...</p>}
				{!error && !isLoading && sortedTasks.length === 0 && (
					<p className={styles.message}>No upcoming assignments.</p>
				)}
				<ul className={styles.list}>
					{sortedTasks.map((task) => (
						<li className={styles.task} key={task.id}>
							<label className={styles.taskDetails}>
								<input
									className={styles.checkbox}
									checked={task.completed}
									onChange={() => onToggleTask(task.id)}
									type="checkbox"
								/>
								<span className={styles.taskText}>
									<span className={styles.title}>{task.title}</span>
									<span className={styles.course}>{task.course}</span>
								</span>
							</label>
							<time className={styles.dueDate} dateTime={task.dueDate}>
								{formatDueDate(task.dueDate)}
							</time>
						</li>
					))}
				</ul>
			</section>
		</>
	);
}
