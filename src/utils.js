export const cursor = () => {
	document.addEventListener("mousemove", function (e) {
		var x = e.pageX;
		var y = e.pageY;
		var newposX = x;
		var newposY = y;
		const cursor = document.querySelector(".cursor-follower");
		if (!cursor) return; // the new landing page has no cursor follower
		cursor.style.transform = `translate3d(${newposX}px,${newposY}px,0px)`;
		let a = document.querySelectorAll("a");
		a.forEach((element) => {
			element.addEventListener("mouseenter", function () {
				cursor.classList.add("cursor-hover");
			});
			element.addEventListener("mouseleave", function () {
				cursor.classList.remove("cursor-hover");
			});
		});
	});
};

// Header
export const stickyNav = () => {
	let offset = window.scrollY;
	const sticky = document.querySelectorAll(".header");
	sticky.forEach((sticky) => {
		if (sticky) {
			if (offset > 100) {
				sticky.classList.add("fixed");
				document
					.querySelector("body")
					.classList.remove("background-enabled");
			} else {
				sticky.classList.remove("fixed");
				document
					.querySelector("body")
					.classList.add("background-enabled");
			}
		}
	});
};
